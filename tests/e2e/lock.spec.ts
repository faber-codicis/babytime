import { expect, test, type CDPSession, type Page } from '@playwright/test';
import { openApp, openSettings, waitForApp } from './helpers';

test.use({ timezoneId: 'Europe/Vienna', locale: 'de-AT' });

/**
 * App lock (0.20.0). Chromium only: the virtual authenticator comes from the DevTools protocol. It plays the phone's
 * Face ID / fingerprint: "verified" = the person passed the check, "not verified" = it failed or was cancelled.
 */
test.skip(({ browserName }) => browserName !== 'chromium', 'virtual authenticator needs Chromium');

interface Phone {
  cdp: CDPSession;
  authenticatorId: string;
  /** What the next Face ID / fingerprint check will do. */
  passes: (ok: boolean) => Promise<void>;
}

async function addPhone(page: Page): Promise<Phone> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('WebAuthn.enable');
  const { authenticatorId } = await cdp.send('WebAuthn.addVirtualAuthenticator', {
    options: {
      protocol: 'ctap2',
      transport: 'internal',
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });
  return {
    cdp,
    authenticatorId,
    passes: async (ok) => {
      await cdp.send('WebAuthn.setUserVerified', { authenticatorId, isUserVerified: ok });
    },
  };
}

const lockSwitch = (page: Page) => page.getByRole('switch', { name: /^App-Sperre/ });

/** Leaves the app like pressing home and comes back `afterMs` later (the clock is moved, not waited for). */
async function leaveAndReturn(page: Page, afterMs: number) {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.evaluate((ms) => {
    const real = Date.now.bind(Date);
    Date.now = () => real() + ms;
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  }, afterMs);
}

const lockedScreen = (page: Page) => page.getByRole('heading', { name: 'Baby Time ist gesperrt' });

async function enableLock(page: Page) {
  await openSettings(page, 'Daten & Backup');
  await expect(lockSwitch(page)).toHaveAttribute('aria-checked', 'false');
  await lockSwitch(page).click();
  await expect(page.getByText('App-Sperre ist an')).toBeVisible();
  await expect(lockSwitch(page)).toHaveAttribute('aria-checked', 'true');
}

test('off by default; the row is missing where the phone cannot check the user', async ({ page }) => {
  await openApp(page);
  await openSettings(page, 'Daten & Backup');
  // No authenticator in this browser: no row, no lock.
  await expect(page.getByRole('heading', { name: 'Sicherheit' })).toHaveCount(0);
  await page.reload();
  await waitForApp(page);
  await expect(lockedScreen(page)).toHaveCount(0);
});

test('switch on, restart: locked without any data; wrong check stays locked; right check opens', async ({ page }) => {
  const phone = await addPhone(page);
  await openApp(page);
  await page.getByRole('button', { name: 'Windel', exact: true }).click();
  await page.getByRole('dialog', { name: 'Windel' }).getByRole('button', { name: 'Nass' }).click();
  await enableLock(page);

  await phone.passes(false);
  await page.reload();
  await waitForApp(page);
  await expect(lockedScreen(page)).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Hauptnavigation' })).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText('Windel');

  await page.getByRole('button', { name: 'Entsperren' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Nicht entsperrt' })).toBeVisible();
  await expect(lockedScreen(page)).toBeVisible();

  await phone.passes(true);
  await page.getByRole('button', { name: 'Entsperren' }).click();
  await expect(lockedScreen(page)).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Hauptnavigation' })).toBeVisible();
  // The entry is still there after unlocking.
  await page.getByRole('navigation', { name: 'Hauptnavigation' }).getByRole('link', { name: 'Verlauf' }).click();
  await expect(page.getByRole('main')).toContainText('Windel nass');
});

test('locks after the chosen time away; default 1 minute', async ({ page }) => {
  const phone = await addPhone(page);
  await openApp(page);
  await enableLock(page);
  await expect(page.getByLabel('Sperren')).toHaveValue('1');

  await phone.passes(false); // a failed check keeps the lock screen up
  await leaveAndReturn(page, 30_000);
  await expect(lockedScreen(page)).toHaveCount(0);

  await leaveAndReturn(page, 61_000);
  await expect(lockedScreen(page)).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Hauptnavigation' })).toHaveCount(0);
});

test('"Sofort" locks as soon as the app is left', async ({ page }) => {
  const phone = await addPhone(page);
  await openApp(page);
  await enableLock(page);
  await page.getByLabel('Sperren').selectOption('0');
  await phone.passes(false);
  await leaveAndReturn(page, 0);
  await expect(lockedScreen(page)).toBeVisible();
  // The choice survives a restart.
  await page.reload();
  await expect(lockedScreen(page)).toBeVisible();
  await phone.passes(true);
  await page.getByRole('button', { name: 'Entsperren' }).click();
  await openSettings(page, 'Daten & Backup');
  await expect(page.getByLabel('Sperren')).toHaveValue('0');
});

test('switching off needs a successful check', async ({ page }) => {
  const phone = await addPhone(page);
  await openApp(page);
  await enableLock(page);

  await phone.passes(false);
  await lockSwitch(page).click();
  await expect(page.getByText('Nicht entsperrt. Die App-Sperre bleibt an.')).toBeVisible();
  await expect(lockSwitch(page)).toHaveAttribute('aria-checked', 'true');

  await phone.passes(true);
  await lockSwitch(page).click();
  await expect(page.getByText('App-Sperre ist aus')).toBeVisible();
  await page.reload();
  await waitForApp(page);
  await expect(lockedScreen(page)).toHaveCount(0);
});

test('cancelled set-up leaves the lock off', async ({ page }) => {
  const phone = await addPhone(page);
  await openApp(page);
  await phone.passes(false);
  await openSettings(page, 'Daten & Backup');
  await lockSwitch(page).click();
  await expect(page.getByText(/Die App-Sperre bleibt aus/)).toBeVisible();
  await expect(lockSwitch(page)).toHaveAttribute('aria-checked', 'false');
});

test('"Entsperren klappt nicht?" deletes everything and the lock, after a second question', async ({ page }) => {
  const phone = await addPhone(page);
  await openApp(page);
  await enableLock(page);
  await phone.passes(false);
  await page.reload();
  await waitForApp(page);

  await page.getByText('Entsperren klappt nicht?').click();
  await page.getByRole('button', { name: 'Sperre und alle Daten löschen' }).click();
  await expect(page.getByRole('alert').filter({ hasText: 'Wirklich?' })).toBeVisible();
  await page.getByRole('button', { name: 'Ja, alles löschen' }).click();

  // Fresh install: first start, no lock.
  await expect(page.getByRole('button', { name: 'Ohne Namen fortfahren' })).toBeVisible();
  await expect(lockedScreen(page)).toHaveCount(0);
});

test('"Alle Daten löschen" also removes the lock', async ({ page }) => {
  await addPhone(page);
  await openApp(page);
  await enableLock(page);
  await page.getByRole('button', { name: /^Alle Daten löschen/ }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Alles löschen' }).click();
  await expect(page.getByRole('button', { name: 'Ohne Namen fortfahren' })).toBeVisible();
  await page.reload();
  await waitForApp(page);
  await expect(lockedScreen(page)).toHaveCount(0);
});

import { expect, test, type Page } from '@playwright/test';
import { de } from '../../src/strings.de';
import { en } from '../../src/strings.en';
import { skipTutorial, waitForApp } from './helpers';

async function checkLayout(page: Page, selector: string, width: number, minTarget = 0) {
  const problems = await page.locator(selector).evaluateAll(
    (elements, { width, minTarget }) => elements.flatMap((element) => {
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) return [];
      return box.left < -0.5 || box.right > width + 0.5 ||
        element.scrollWidth > element.clientWidth + 1 ||
        box.width < minTarget - 0.1 || box.height < minTarget - 0.1
        ? [element.textContent?.trim() || element.getAttribute('aria-label')]
        : [];
    }),
    { width, minTarget },
  );
  expect(problems, selector).toEqual([]);
}

async function checkContrast(page: Page, selector: string) {
  const contrast = await page.locator(selector).evaluateAll((elements) => {
    function luminance(rgb: string) {
      const channels = rgb.match(/\d+/g)!.slice(0, 3).map((part) => {
        const channel = Number(part) / 255;
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
    }
    return elements.map((element) => {
      let background = getComputedStyle(element).backgroundColor;
      for (let parent = element.parentElement; background === 'rgba(0, 0, 0, 0)' && parent; parent = parent.parentElement) {
        background = getComputedStyle(parent).backgroundColor;
      }
      const text = luminance(getComputedStyle(element).color);
      const surface = luminance(background);
      return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05);
    });
  });
  expect(contrast.length).toBeGreaterThan(0);
  for (const ratio of contrast) expect(ratio, selector).toBeGreaterThanOrEqual(4.5);
}

for (const strings of [de, en]) {
  test.describe(strings.locale, () => {
    test.use({ locale: strings.locale, timezoneId: 'Europe/Vienna' });

    test('critical labels fit from 320 to 390 px and night actions are reachable', async ({ page }) => {
      await page.clock.setFixedTime(new Date(2026, 9, 21, 3));
      await page.goto('/');
      await waitForApp(page);
      await page.getByRole('button', { name: strings.onboarding.skip }).click();
      await skipTutorial(page, strings.tutorial.skip);
      const nav = page.getByRole('navigation', { name: strings.nav.a11y });
      await expect(nav.getByRole('link')).toHaveCount(4);
      await expect(page.locator('.stats li')).toHaveCount(3);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      for (const width of [320, 360, 375, 390]) {
        await page.setViewportSize({ width, height: 720 });
        await checkLayout(page, '.tab-label, .stat-label', width);
        await checkLayout(page, '.tabbar a, .dock button', width, 44);
      }
      const dayText = '.hero-head, .hero-big, .header-sub, .stat-label, .dock button, .tab-label';
      await checkContrast(page, dayText);

      await nav.getByRole('link', { name: strings.nav.settings }).click();
      await page.getByRole('button', { name: new RegExp('^' + strings.partner.open) }).click();
      await expect(page.getByLabel(strings.partner.password)).toBeVisible();
      for (const width of [320, 360, 375, 390]) {
        await page.setViewportSize({ width, height: 720 });
        await checkLayout(page, 'dialog[open] h2, dialog[open] label, dialog[open] p', width);
        await checkLayout(page, 'dialog[open] button', width, 44);
      }
      await page.getByRole('button', { name: strings.partner.cancel }).click();

      await nav.getByRole('link', { name: strings.nav.today }).click();
      await page.evaluate(() => localStorage.setItem('babytime-theme', 'dark'));
      await page.reload();
      await expect(page.locator('.stats li')).toHaveCount(3);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      await checkContrast(page, dayText);

      // Enter actual night mode at 03:00 via the stored appearance preference.
      await page.evaluate(() => localStorage.setItem('babytime-theme', 'night'));
      await page.reload();
      await expect(page.locator('.night')).toBeVisible();
      for (const width of [320, 360, 375, 390]) {
        await page.setViewportSize({ width, height: 720 });
        await checkLayout(page, '.night-card-label, .night-card-big', width);
        await checkLayout(page, '.night button', width, 44);
      }
      await checkContrast(page, '.night-card-label, .night-card-big, .night-ring-label, .night-feed, .night-btn');
    });

    test('the lock recovery stays scrollable on a short phone when WebAuthn is unavailable', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 400 });
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'credentials', { value: undefined });
        localStorage.setItem('babytime-lock', JSON.stringify({ v: 1, id: 'dGVzdC1pZA', grace: 1 }));
      });
      await page.goto('/');
      await waitForApp(page);
      const unlock = page.getByRole('button', { name: strings.lock.unlock, exact: true });
      await unlock.click();
      await expect(page.getByRole('alert')).toHaveText(strings.lock.failed);
      await page.getByText(strings.lock.trouble, { exact: true }).click();
      await page.getByRole('button', { name: strings.lock.reset, exact: true }).click();
      await expect(page.getByRole('button', { name: strings.lock.resetConfirm })).toBeVisible();
      await page.locator('main').evaluate((main) => { main.scrollTop = 0; });
      await expect(page.getByRole('heading', { name: strings.lock.lockedTitle })).toBeInViewport({ ratio: 1 });
      await expect(page.getByRole('navigation')).toHaveCount(0);
    });
  });
}

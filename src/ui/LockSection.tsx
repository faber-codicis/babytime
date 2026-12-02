import { useEffect, useState } from 'preact/hooks';
import { DEFAULT_GRACE, LOCK_GRACE_MINUTES, type LockGrace } from '../logic/appLock';
import { t } from '../strings';
import { GUIDE_ANCHOR } from './Guide';
import { disableLock, enableLock, setLockGrace, useLockState } from './lockState';
import { SelectRow, SettingsSection, SwitchRow } from './SettingsRows';
import { createLockCredential, isLockSupported, verifyLockCredential } from './webauthn';

/**
 * "Sicherheit" in Daten & Backup (0.20.0): the app lock, off by default. The row only shows where the phone can check
 * Face ID, fingerprint or code – or when a lock is already on, so it can always be switched off again.
 */
export function LockSection({ onMessage }: { onMessage: (text: string) => void }) {
  const { config } = useLockState();
  const [supported, setSupported] = useState<boolean>();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    void isLockSupported().then(setSupported);
  }, []);

  if (supported === undefined && !config) return null;
  if (!supported && !config) return null;

  const toggle = async (on: boolean) => {
    if (busy) return;
    setBusy(true);
    try {
      if (on) {
        const made = await createLockCredential();
        if ('error' in made) onMessage(made.error === 'cancelled' ? t.lock.setupCancelled : t.lock.setupFailed);
        else if (!enableLock({ credentialId: made.id, grace: DEFAULT_GRACE })) onMessage(t.lock.noStorage);
        else onMessage(t.lock.on);
      } else if (config) {
        // Switching off needs a fresh check, so nobody can do it on an unlocked phone that was just left lying around.
        const result = await verifyLockCredential(config.credentialId);
        if (result === 'ok') {
          disableLock();
          onMessage(t.lock.off);
        } else onMessage(result === 'cancelled' ? t.lock.offCancelled : t.lock.offFailed);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <SettingsSection id="settings-security" title={t.lock.section}>
      <div class="data-group">
        <SwitchRow id={GUIDE_ANCHOR.lock} icon="lock" label={t.lock.title} hint={t.lock.hint} checked={config !== undefined} onChange={(on) => void toggle(on)} />
        {config && (
          <SelectRow
            icon="clock"
            label={t.lock.graceLabel}
            options={LOCK_GRACE_MINUTES.map((minutes) => [String(minutes), t.lock.graceNames[`${minutes}`]] as const)}
            value={String(config.grace)}
            onChange={(value) => setLockGrace(Number(value) as LockGrace)}
          />
        )}
      </div>
      <details class="settings-note settings-more">
        <summary>
          {t.lock.note} <span class="settings-more-link">{t.lock.noteMore}</span>
        </summary>
        <p>{t.lock.noteMoreText}</p>
      </details>
    </SettingsSection>
  );
}

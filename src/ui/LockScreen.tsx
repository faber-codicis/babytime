import { useEffect, useRef, useState } from 'preact/hooks';
import { deleteAllData } from '../data/backup';
import { resetTheme } from '../data/theme';
import { t } from '../strings';
import { Icon } from './icons';
import { disableLock, getLockState, unlockApp } from './lockState';
import { verifyLockCredential } from './webauthn';

/**
 * What is shown instead of the app while it is locked (0.20.0): no entries, no baby name, no photo.
 * Unlocking is tried once automatically (it may be refused until the person taps – Safari insists on a tap).
 */
export function LockScreen() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const running = useRef(false);

  const attempt = async (byTap: boolean) => {
    const config = getLockState().config;
    if (!config || running.current) return;
    running.current = true;
    setBusy(true);
    setMessage(undefined);
    const result = await verifyLockCredential(config.credentialId);
    running.current = false;
    if (result === 'ok') {
      unlockApp();
      return;
    }
    setBusy(false);
    // The automatic try stays quiet: the screen already says what to do.
    if (byTap) setMessage(result === 'cancelled' ? t.lock.cancelled : t.lock.failed);
  };

  useEffect(() => {
    if (document.visibilityState === 'visible') void attempt(false);
    // Coming back while locked ("sofort"): ask again, so Face ID appears without a tap where the browser allows it.
    const onVisible = () => {
      if (document.visibilityState === 'visible') void attempt(false);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  const reset = async () => {
    await deleteAllData();
    resetTheme();
    disableLock();
    location.hash = '';
    location.reload();
  };

  return (
    <main class="lock" aria-labelledby="lock-title">
      <span class="lock-badge" aria-hidden="true">
        <Icon name="lock" size={36} />
      </span>
      <h1 id="lock-title" class="lock-title">
        {t.lock.lockedTitle}
      </h1>
      <p class="lock-text">{t.lock.lockedText}</p>
      <button type="button" class="big-btn big-btn--rose lock-btn" autoFocus aria-busy={busy} onClick={() => void attempt(true)}>
        {busy ? t.lock.checking : t.lock.unlock}
      </button>
      <p class="lock-message" role="alert">
        {message}
      </p>

      <details class="lock-trouble">
        <summary>{t.lock.trouble}</summary>
        <p>{t.lock.troubleText}</p>
        {confirming ? (
          <div class="lock-confirm">
            <p role="alert">{t.lock.resetSure}</p>
            <button type="button" class="big-btn big-btn--rose" autoFocus onClick={() => setConfirming(false)}>
              {t.lock.resetKeep}
            </button>
            <button type="button" class="big-btn big-btn--warn-solid" onClick={() => void reset()}>
              {t.lock.resetConfirm}
            </button>
          </div>
        ) : (
          <button type="button" class="big-btn big-btn--warn" onClick={() => setConfirming(true)}>
            {t.lock.reset}
          </button>
        )}
      </details>
    </main>
  );
}

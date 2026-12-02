import { parseLockConfig, serializeLockConfig, type LockConfig } from '../logic/appLock';

/**
 * App lock setting (0.20.0). Kept in localStorage like the design: the app must know synchronously, before it draws
 * anything, whether it starts locked. It belongs to this phone: not part of any backup or partner file (the key
 * only works on the device that made it), and removed again by "Alle Daten löschen".
 */
export const LOCK_KEY = 'babytime-lock';

export function getLockConfig(): LockConfig | undefined {
  try {
    return parseLockConfig(localStorage.getItem(LOCK_KEY));
  } catch {
    return undefined;
  }
}

/** False if the browser refuses to store it – then the lock must not be switched on (it would be gone at restart). */
export function saveLockConfig(config: LockConfig): boolean {
  try {
    localStorage.setItem(LOCK_KEY, serializeLockConfig(config));
    return getLockConfig()?.credentialId === config.credentialId;
  } catch {
    return false;
  }
}

export function removeLockConfig(): void {
  try {
    localStorage.removeItem(LOCK_KEY);
  } catch {
    // Nothing stored, nothing to remove.
  }
}

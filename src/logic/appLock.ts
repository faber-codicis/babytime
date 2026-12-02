/**
 * App lock (0.20.0): pure rules, no browser APIs, so they can be tested in Node.
 * It is a screen lock, not encryption: it decides when the app hides its content, nothing more.
 */

/** Minutes in the background before the lock comes back; 0 = as soon as the app is left. */
export const LOCK_GRACE_MINUTES = [0, 1, 5] as const;
export type LockGrace = (typeof LOCK_GRACE_MINUTES)[number];
export const DEFAULT_GRACE: LockGrace = 1;

export interface LockConfig {
  /** WebAuthn credential id, base64url. It is no secret: the key itself never leaves the phone's secure chip. */
  credentialId: string;
  grace: LockGrace;
}

export function isGrace(value: unknown): value is LockGrace {
  return typeof value === 'number' && (LOCK_GRACE_MINUTES as readonly number[]).includes(value);
}

const BASE64URL = /^[A-Za-z0-9_-]+$/;

/** Reads the stored text; anything unexpected counts as "no lock" (never a half-working lock). */
export function parseLockConfig(raw: string | null | undefined): LockConfig | undefined {
  if (!raw) return undefined;
  try {
    const data = JSON.parse(raw) as { v?: unknown; id?: unknown; grace?: unknown };
    if (data.v !== 1 || typeof data.id !== 'string' || data.id.length < 8 || data.id.length > 1400 || !BASE64URL.test(data.id)) {
      return undefined;
    }
    return { credentialId: data.id, grace: isGrace(data.grace) ? data.grace : DEFAULT_GRACE };
  } catch {
    return undefined;
  }
}

export function serializeLockConfig(config: LockConfig): string {
  return JSON.stringify({ v: 1, id: config.credentialId, grace: config.grace });
}

/**
 * Whether coming back from the background locks the app again. `hiddenAt` is when the app was left (kept in memory
 * only: if the system closed the app meanwhile, the next start is locked anyway).
 * A clock that went backwards locks, to be on the safe side.
 */
export function shouldLockAfterHidden(hiddenAt: number, now: number, grace: LockGrace): boolean {
  if (grace === 0) return true;
  if (now < hiddenAt) return true;
  return now - hiddenAt >= grace * 60_000;
}

export function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function fromBase64Url(text: string): Uint8Array | undefined {
  if (!BASE64URL.test(text)) return undefined;
  try {
    const padded = text.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(text.length / 4) * 4, '=');
    return Uint8Array.from(atob(padded), (c) => c.charCodeAt(0));
  } catch {
    return undefined;
  }
}

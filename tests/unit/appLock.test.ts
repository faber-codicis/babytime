import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getLockConfig, LOCK_KEY, removeLockConfig, saveLockConfig } from '../../src/data/lock';
import { DEFAULT_GRACE, fromBase64Url, parseLockConfig, serializeLockConfig, shouldLockAfterHidden, toBase64Url } from '../../src/logic/appLock';

const MIN = 60_000;

describe('shouldLockAfterHidden (0.20.0)', () => {
  it('"sofort" always locks', () => {
    expect(shouldLockAfterHidden(1000, 1000, 0)).toBe(true);
    expect(shouldLockAfterHidden(1000, 1001, 0)).toBe(true);
  });

  it('1 minute: stays open just under a minute, locks from a minute on', () => {
    expect(shouldLockAfterHidden(0, MIN - 1, 1)).toBe(false);
    expect(shouldLockAfterHidden(0, MIN, 1)).toBe(true);
  });

  it('5 minutes: stays open after 4 minutes, locks at 5', () => {
    expect(shouldLockAfterHidden(0, 4 * MIN, 5)).toBe(false);
    expect(shouldLockAfterHidden(0, 5 * MIN, 5)).toBe(true);
  });

  it('a clock that went backwards locks', () => {
    expect(shouldLockAfterHidden(10 * MIN, 5 * MIN, 5)).toBe(true);
  });
});

describe('lock config', () => {
  const id = toBase64Url(new Uint8Array([1, 2, 3, 250, 251, 252, 253, 254, 255, 0, 9, 8]));

  it('round trips', () => {
    expect(parseLockConfig(serializeLockConfig({ credentialId: id, grace: 5 }))).toEqual({ credentialId: id, grace: 5 });
  });

  it('an unknown grace falls back to the default', () => {
    expect(parseLockConfig(JSON.stringify({ v: 1, id, grace: 7 }))?.grace).toBe(DEFAULT_GRACE);
  });

  it('anything unexpected means: no lock', () => {
    for (const raw of [null, '', 'x', '{}', '[]', JSON.stringify({ v: 2, id }), JSON.stringify({ v: 1, id: 'a b!' }), JSON.stringify({ v: 1, id: 'abc' }), JSON.stringify({ v: 1 })]) {
      expect(parseLockConfig(raw), String(raw)).toBeUndefined();
    }
  });

  it('base64url keeps every byte and never uses + / =', () => {
    const bytes = Uint8Array.from({ length: 256 }, (_, i) => i);
    const text = toBase64Url(bytes);
    expect(text).toMatch(/^[A-Za-z0-9_-]+$/);
    expect([...fromBase64Url(text)!]).toEqual([...bytes]);
    expect(fromBase64Url('not valid!')).toBeUndefined();
  });
});

describe('lock storage', () => {
  // Node has no localStorage: a small stand-in.
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('saves, reads and removes; a broken value reads as no lock', () => {
    const id = toBase64Url(new Uint8Array(16).fill(7));
    expect(getLockConfig()).toBeUndefined();
    expect(saveLockConfig({ credentialId: id, grace: 1 })).toBe(true);
    expect(getLockConfig()).toEqual({ credentialId: id, grace: 1 });
    removeLockConfig();
    expect(getLockConfig()).toBeUndefined();
    localStorage.setItem(LOCK_KEY, '{kaputt');
    expect(getLockConfig()).toBeUndefined();
    localStorage.removeItem(LOCK_KEY);
  });
});

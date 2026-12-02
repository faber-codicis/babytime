import { useEffect, useState } from 'preact/hooks';
import { getLockConfig, removeLockConfig, saveLockConfig } from '../data/lock';
import { shouldLockAfterHidden, type LockConfig, type LockGrace } from '../logic/appLock';

/**
 * Whether the app is locked, and the lock setting (0.20.0). A tiny store outside the components, because the lock
 * must also react to the app being left and entered again. With a lock set up, every start begins locked.
 */
interface LockState {
  config: LockConfig | undefined;
  locked: boolean;
}

const initialConfig = getLockConfig();
let state: LockState = { config: initialConfig, locked: initialConfig !== undefined };
const listeners = new Set<() => void>();

function set(next: LockState): void {
  state = next;
  listeners.forEach((listener) => listener());
}

export function useLockState(): LockState {
  const [, rerender] = useState(0);
  useEffect(() => {
    const listener = () => rerender((n) => n + 1);
    listeners.add(listener);
    listener(); // a change between first render and this effect
    return () => void listeners.delete(listener);
  }, []);
  return state;
}

export const getLockState = (): LockState => state;

/** Switch the lock on (the person is using the app right now, so it stays open until it is left). */
export function enableLock(config: LockConfig): boolean {
  if (!saveLockConfig(config)) return false;
  set({ config, locked: false });
  return true;
}

export function disableLock(): void {
  removeLockConfig();
  set({ config: undefined, locked: false });
}

export function setLockGrace(grace: LockGrace): void {
  if (!state.config) return;
  const config = { ...state.config, grace };
  if (saveLockConfig(config)) set({ ...state, config });
}

export function lockNow(): void {
  if (state.config && !state.locked) set({ ...state, locked: true });
}

export function unlockApp(): void {
  if (state.locked) set({ ...state, locked: false });
}

/**
 * Once in the app root: locks when the app is left for "sofort", or when it comes back after longer than the chosen
 * time. The moment of leaving is kept in memory only.
 */
export function watchLock(): () => void {
  let hiddenAt: number | undefined;
  const onChange = () => {
    const config = state.config;
    if (!config) {
      hiddenAt = undefined;
      return;
    }
    if (document.visibilityState === 'hidden') {
      hiddenAt = Date.now();
      // "Sofort": hide the content before the system takes its picture for the app switcher.
      if (config.grace === 0) lockNow();
      return;
    }
    const left = hiddenAt;
    hiddenAt = undefined;
    if (left !== undefined && shouldLockAfterHidden(left, Date.now(), config.grace)) lockNow();
  };
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

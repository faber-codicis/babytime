import { useEffect } from 'preact/hooks';
import { App } from './app';
import { LockScreen } from './ui/LockScreen';
import { useLockState, watchLock } from './ui/lockState';

/**
 * The app behind the optional lock (0.20.0). While locked, `App` is not mounted at all: no entry is read from the
 * database and none is drawn, until the phone has confirmed Face ID, fingerprint or code.
 */
export function Root() {
  const { locked } = useLockState();
  useEffect(() => watchLock(), []);
  return locked ? <LockScreen /> : <App />;
}

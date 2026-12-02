import { fromBase64Url, toBase64Url } from '../logic/appLock';

/**
 * Face ID, fingerprint or phone code through WebAuthn (0.20.0). Only the phone's own ("platform") authenticator is
 * used, always with user verification. There is no server: the challenge is random and local, and the answer is not
 * checked cryptographically – the lock is a screen lock, and the phone only answers after a successful check.
 */

export type VerifyResult = 'ok' | 'cancelled' | 'failed';

const random = (length: number) => crypto.getRandomValues(new Uint8Array(length));

/** Whether this phone can check the user at all (Face ID, fingerprint or code set up). */
export async function isLockSupported(): Promise<boolean> {
  try {
    if (typeof PublicKeyCredential === 'undefined' || !navigator.credentials) return false;
    return (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable?.()) === true;
  } catch {
    return false;
  }
}

/** NotAllowedError = the person cancelled, the prompt timed out or the page was not in front. */
const resultOf = (error: unknown): VerifyResult => (error instanceof DOMException && error.name === 'NotAllowedError' ? 'cancelled' : 'failed');

/** Creates the key on this phone (asks for Face ID / fingerprint). Returns its id, or why it did not work. */
export async function createLockCredential(): Promise<{ id: string } | { error: Exclude<VerifyResult, 'ok'> }> {
  try {
    const credential = await navigator.credentials.create({
      publicKey: {
        rp: { name: 'Baby Time', id: location.hostname },
        user: { id: random(16), name: 'baby-time', displayName: 'Baby Time' },
        challenge: random(32),
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
        attestation: 'none',
        timeout: 60_000,
      },
    });
    if (!(credential instanceof PublicKeyCredential)) return { error: 'failed' };
    return { id: toBase64Url(new Uint8Array(credential.rawId)) };
  } catch (error) {
    return { error: resultOf(error) as Exclude<VerifyResult, 'ok'> };
  }
}

/** Asks for Face ID / fingerprint with the stored key. */
export async function verifyLockCredential(credentialId: string): Promise<VerifyResult> {
  const id = fromBase64Url(credentialId);
  if (!id) return 'failed';
  try {
    const assertion = await navigator.credentials.get({
      publicKey: {
        rpId: location.hostname,
        challenge: random(32),
        allowCredentials: [{ type: 'public-key', id: id as BufferSource, transports: ['internal'] }],
        userVerification: 'required',
        timeout: 60_000,
      },
    });
    return assertion ? 'ok' : 'failed';
  } catch (error) {
    return resultOf(error);
  }
}

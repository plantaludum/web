import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from 'node:crypto';

/** What a sealed value is for. A value sealed for one purpose does not open for another. */
export type SealPurpose = 'session-tokens' | 'attempt-cookie' | 'return-cookie';

export interface Sealer {
  /** Encrypts `value`. Two calls with the same value give two different results. */
  seal(purpose: SealPurpose, value: string): string;
  /** The value that was sealed, or `undefined` when `sealed` was changed, or sealed with another secret or purpose. */
  open(purpose: SealPurpose, sealed: string): string | undefined;
}

const IV_BYTES = 12;
const TAG_BYTES = 16;

/** A sealer whose keys are derived from `secret`, the base64 text of at least 32 random bytes. */
export const createSealer = (secret: string): Sealer => {
  const material = Buffer.from(secret, 'base64');
  const keys = new Map<SealPurpose, Buffer>();
  const keyOf = (purpose: SealPurpose): Buffer => {
    let key = keys.get(purpose);
    if (key === undefined) {
      key = Buffer.from(hkdfSync('sha256', material, Buffer.alloc(0), `plantaludum:${purpose}`, 32));
      keys.set(purpose, key);
    }
    return key;
  };

  return {
    seal(purpose, value) {
      const iv = randomBytes(IV_BYTES);
      const cipher = createCipheriv('aes-256-gcm', keyOf(purpose), iv);
      const encrypted = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
      return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
    },
    open(purpose, sealed) {
      const bytes = Buffer.from(sealed, 'base64url');
      if (bytes.length < IV_BYTES + TAG_BYTES) return undefined;
      try {
        const decipher = createDecipheriv('aes-256-gcm', keyOf(purpose), bytes.subarray(0, IV_BYTES));
        decipher.setAuthTag(bytes.subarray(IV_BYTES, IV_BYTES + TAG_BYTES));
        return Buffer.concat([decipher.update(bytes.subarray(IV_BYTES + TAG_BYTES)), decipher.final()]).toString(
          'utf8',
        );
      } catch {
        return undefined;
      }
    },
  };
};

/** A new session id: 32 random bytes, as text that fits a cookie. */
export const newSessionId = (): string => randomBytes(32).toString('base64url');

/** What the session file keeps of a session id, so that a copy of the file opens no session. */
export const hashSessionId = (id: string): string => createHash('sha256').update(id).digest('hex');

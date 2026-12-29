import { describe, expect, it } from 'vitest';
import { createSealer, hashSessionId, newSessionId } from './seal.ts';

const secret = (fill: number): string => Buffer.alloc(32, fill).toString('base64');

describe('sealer', () => {
  it('opens a value it sealed', () => {
    const sealer = createSealer(secret(1));

    const sealed = sealer.seal('session-tokens', 'an access token, é included');

    expect(sealed).not.toContain('an access token');
    expect(sealer.open('session-tokens', sealed)).toBe('an access token, é included');
  });

  it('opens a value sealed by another sealer with the same secret', () => {
    const sealed = createSealer(secret(1)).seal('attempt-cookie', 'value');

    expect(createSealer(secret(1)).open('attempt-cookie', sealed)).toBe('value');
  });

  it('seals the same value differently each time', () => {
    const sealer = createSealer(secret(1));

    expect(sealer.seal('session-tokens', 'value')).not.toBe(sealer.seal('session-tokens', 'value'));
  });

  it('refuses a value sealed with another secret', () => {
    const sealed = createSealer(secret(1)).seal('session-tokens', 'value');

    expect(createSealer(secret(2)).open('session-tokens', sealed)).toBeUndefined();
  });

  it('refuses a value sealed for another purpose', () => {
    const sealer = createSealer(secret(1));

    expect(sealer.open('attempt-cookie', sealer.seal('return-cookie', 'value'))).toBeUndefined();
  });

  it('refuses a changed value, wherever the change is', () => {
    const sealer = createSealer(secret(1));
    const bytes = Buffer.from(sealer.seal('session-tokens', 'a value long enough to change'), 'base64url');

    for (const index of [0, 12, 28, bytes.length - 1]) {
      const changed = Buffer.from(bytes);
      changed[index] = changed[index]! ^ 1;

      expect(sealer.open('session-tokens', changed.toString('base64url'))).toBeUndefined();
    }
  });

  it('refuses a value that is too short, or empty', () => {
    const sealer = createSealer(secret(1));

    expect(sealer.open('session-tokens', '')).toBeUndefined();
    expect(sealer.open('session-tokens', 'c2hvcnQ')).toBeUndefined();
  });
});

describe('session id', () => {
  it('is 32 random bytes, different each time', () => {
    const id = newSessionId();

    expect(Buffer.from(id, 'base64url')).toHaveLength(32);
    expect(newSessionId()).not.toBe(id);
  });

  it('is hashed with SHA-256, the same way each time', () => {
    expect(hashSessionId('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
});

import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { createSealer, hashSessionId } from './seal.ts';
import { openSessionStore, type SessionStore, type SessionTokens, type SessionUser } from './store.ts';

const secret = (fill: number): string => Buffer.alloc(32, fill).toString('base64');
const at = (text: string): Temporal.Instant => Temporal.Instant.from(text);

const user: SessionUser = { id: 'user-1', username: 'linnaeus', roles: ['USER', 'MODERATOR'] };
const tokens: SessionTokens = {
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  idToken: 'id-1',
  accessExpiresAt: at('2026-03-01T10:05:00Z'),
};
const opened = at('2026-03-01T10:00:00Z');

let database: DatabaseSync;
let store: SessionStore;

beforeEach(() => {
  database = new DatabaseSync(':memory:');
  store = openSessionStore(database, createSealer(secret(1)));
});

const rows = (): Record<string, unknown>[] => database.prepare('SELECT * FROM session').all();

describe('schema', () => {
  it('is created in an empty database, with its version', () => {
    expect(database.prepare('PRAGMA user_version').get()).toEqual({ user_version: 1 });
    expect(rows()).toEqual([]);
  });

  it('is kept, with its rows, when the database is opened again', () => {
    store.create('session-a', { user, tokens }, opened);

    const again = openSessionStore(database, createSealer(secret(1)));

    expect(again.read('session-a')?.user).toEqual(user);
  });

  it('is refused when it is newer than this server', () => {
    database.exec('PRAGMA user_version = 2');

    expect(() => openSessionStore(database, createSealer(secret(1)))).toThrow(/schema 2/);
  });
});

describe('session store', () => {
  it('reads a session it created', () => {
    store.create('session-a', { user, tokens }, opened);

    const session = store.read('session-a');

    expect(session?.user).toEqual(user);
    expect(session?.tokens.accessToken).toBe('access-1');
    expect(session?.tokens.refreshToken).toBe('refresh-1');
    expect(session?.tokens.idToken).toBe('id-1');
    expect(session?.tokens.accessExpiresAt.equals(tokens.accessExpiresAt)).toBe(true);
    expect(session?.createdAt.equals(opened)).toBe(true);
    expect(session?.lastUsedAt.equals(opened)).toBe(true);
  });

  it('reads nothing for an unknown id', () => {
    store.create('session-a', { user, tokens }, opened);

    expect(store.read('session-b')).toBeUndefined();
  });

  it('keeps neither the session id nor a token in clear', () => {
    store.create('session-a', { user, tokens }, opened);

    const stored = JSON.stringify(rows());

    expect(rows()[0]?.id_hash).toBe(hashSessionId('session-a'));
    for (const clear of ['session-a', 'access-1', 'refresh-1', 'id-1']) expect(stored).not.toContain(clear);
  });

  it('replaces the tokens of a session', () => {
    store.create('session-a', { user, tokens }, opened);
    store.create('session-b', { user, tokens }, opened);

    store.updateTokens('session-a', {
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
      idToken: 'id-2',
      accessExpiresAt: at('2026-03-01T10:10:00Z'),
    });

    const session = store.read('session-a');
    expect(session?.tokens.accessToken).toBe('access-2');
    expect(session?.tokens.refreshToken).toBe('refresh-2');
    expect(session?.tokens.idToken).toBe('id-2');
    expect(session?.tokens.accessExpiresAt.equals(at('2026-03-01T10:10:00Z'))).toBe(true);
    expect(session?.user).toEqual(user);
    expect(store.read('session-b')?.tokens.accessToken).toBe('access-1');
  });

  it('replaces the user of a session', () => {
    store.create('session-a', { user, tokens }, opened);

    store.updateUser('session-a', { id: 'user-1', username: 'carl', roles: ['USER'] });

    expect(store.read('session-a')?.user).toEqual({ id: 'user-1', username: 'carl', roles: ['USER'] });
    expect(store.read('session-a')?.tokens.accessToken).toBe('access-1');
  });

  it('records when a session was last used', () => {
    store.create('session-a', { user, tokens }, opened);

    store.markUsed('session-a', at('2026-03-02T08:00:00Z'));

    expect(store.read('session-a')?.lastUsedAt.equals(at('2026-03-02T08:00:00Z'))).toBe(true);
    expect(store.read('session-a')?.createdAt.equals(opened)).toBe(true);
  });

  it('deletes a session', () => {
    store.create('session-a', { user, tokens }, opened);
    store.create('session-b', { user, tokens }, opened);

    store.delete('session-a');

    expect(store.read('session-a')).toBeUndefined();
    expect(store.read('session-b')).toBeDefined();
  });

  it('deletes the sessions unused for 30 days, and no other', () => {
    const now = at('2026-03-31T10:00:00Z');
    const limit = now.subtract({ hours: 30 * 24 });
    store.create('unused', { user, tokens }, limit.subtract({ seconds: 1 }));
    store.create('used-at-the-limit', { user, tokens }, limit);
    store.create('old-but-used', { user, tokens }, at('2026-01-01T00:00:00Z'));
    store.markUsed('old-but-used', at('2026-03-30T00:00:00Z'));

    expect(store.deleteUnusedSince(limit)).toBe(1);

    expect(store.read('unused')).toBeUndefined();
    expect(store.read('used-at-the-limit')).toBeDefined();
    expect(store.read('old-but-used')).toBeDefined();
  });
});

describe('row that cannot be decrypted', () => {
  it('counts as no session, and is deleted', () => {
    store.create('session-a', { user, tokens }, opened);
    const otherSecret = openSessionStore(database, createSealer(secret(2)));

    expect(otherSecret.read('session-a')).toBeUndefined();

    expect(rows()).toEqual([]);
    expect(store.read('session-a')).toBeUndefined();
  });

  it('leaves the other rows in place', () => {
    store.create('session-a', { user, tokens }, opened);
    const otherSecret = openSessionStore(database, createSealer(secret(2)));
    otherSecret.create('session-b', { user, tokens }, opened);

    expect(otherSecret.read('session-a')).toBeUndefined();

    expect(otherSecret.read('session-b')?.user).toEqual(user);
  });

  it('is a row with one changed token too', () => {
    store.create('session-a', { user, tokens }, opened);
    database.prepare('UPDATE session SET refresh_token = ?').run('AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');

    expect(store.read('session-a')).toBeUndefined();
    expect(rows()).toEqual([]);
  });
});

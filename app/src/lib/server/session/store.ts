import type { AuthenticatedUser } from '@plantaludum/api-sdk/schemas';
import type { DatabaseSync } from 'node:sqlite';
import { hashSessionId, type Sealer } from './seal.ts';

export type Role = AuthenticatedUser['roles'][number];

/** The user of a session, as the API named it when the session was opened or last renewed. */
export interface SessionUser {
  id: string;
  username: string;
  roles: Role[];
}

export interface SessionTokens {
  accessToken: string;
  refreshToken: string;
  idToken: string;
  accessExpiresAt: Temporal.Instant;
}

export interface StoredSession {
  user: SessionUser;
  tokens: SessionTokens;
  createdAt: Temporal.Instant;
  lastUsedAt: Temporal.Instant;
}

export interface SessionStore {
  create(id: string, session: { user: SessionUser; tokens: SessionTokens }, now: Temporal.Instant): void;
  /** The session of `id`, or `undefined` when there is none or when its tokens cannot be decrypted. */
  read(id: string): StoredSession | undefined;
  updateTokens(id: string, tokens: SessionTokens): void;
  updateUser(id: string, user: SessionUser): void;
  markUsed(id: string, now: Temporal.Instant): void;
  delete(id: string): void;
  /** Deletes the sessions last used before `instant`, and returns how many there were. */
  deleteUnusedSince(instant: Temporal.Instant): number;
}

const SCHEMA_VERSION = 1;

const createSchema = (database: DatabaseSync): void => {
  const { user_version: version } = database.prepare('PRAGMA user_version').get() as { user_version: number };
  if (version > SCHEMA_VERSION) {
    throw new Error(`The session file has schema ${version}, and this server knows schema ${SCHEMA_VERSION} at most.`);
  }
  if (version === SCHEMA_VERSION) return;
  database.exec(`
    BEGIN;
    CREATE TABLE session (
      id_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      roles TEXT NOT NULL,
      access_token TEXT NOT NULL,
      refresh_token TEXT NOT NULL,
      id_token TEXT NOT NULL,
      access_expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      last_used_at INTEGER NOT NULL
    ) STRICT;
    CREATE INDEX session_last_used_at ON session (last_used_at);
    PRAGMA user_version = ${SCHEMA_VERSION};
    COMMIT;
  `);
};

interface Row {
  user_id: string;
  username: string;
  roles: string;
  access_token: string;
  refresh_token: string;
  id_token: string;
  access_expires_at: number;
  created_at: number;
  last_used_at: number;
}

// A JavaScript number is written as REAL, which a STRICT table refuses in an INTEGER column.
const milliseconds = (instant: Temporal.Instant): bigint => BigInt(instant.epochMilliseconds);
const instant = (epochMilliseconds: number): Temporal.Instant =>
  Temporal.Instant.fromEpochMilliseconds(epochMilliseconds);

/** The session store on `database`, whose schema is created when the database is empty. */
export const openSessionStore = (database: DatabaseSync, sealer: Sealer): SessionStore => {
  createSchema(database);

  const insert = database.prepare(
    `INSERT INTO session (id_hash, user_id, username, roles, access_token, refresh_token, id_token,
       access_expires_at, created_at, last_used_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const select = database.prepare('SELECT * FROM session WHERE id_hash = ?');
  const updateTokens = database.prepare(
    'UPDATE session SET access_token = ?, refresh_token = ?, id_token = ?, access_expires_at = ? WHERE id_hash = ?',
  );
  const updateUser = database.prepare('UPDATE session SET user_id = ?, username = ?, roles = ? WHERE id_hash = ?');
  const markUsed = database.prepare('UPDATE session SET last_used_at = ? WHERE id_hash = ?');
  const remove = database.prepare('DELETE FROM session WHERE id_hash = ?');
  const removeUnused = database.prepare('DELETE FROM session WHERE last_used_at < ?');

  const seal = (token: string): string => sealer.seal('session-tokens', token);
  const sealed = (tokens: SessionTokens): [string, string, string, bigint] => [
    seal(tokens.accessToken),
    seal(tokens.refreshToken),
    seal(tokens.idToken),
    milliseconds(tokens.accessExpiresAt),
  ];

  return {
    create(id, { user, tokens }, now) {
      insert.run(
        hashSessionId(id),
        user.id,
        user.username,
        JSON.stringify(user.roles),
        ...sealed(tokens),
        milliseconds(now),
        milliseconds(now),
      );
    },
    read(id) {
      const idHash = hashSessionId(id);
      const row = select.get(idHash) as Row | undefined;
      if (row === undefined) return undefined;
      const accessToken = sealer.open('session-tokens', row.access_token);
      const refreshToken = sealer.open('session-tokens', row.refresh_token);
      const idToken = sealer.open('session-tokens', row.id_token);
      if (accessToken === undefined || refreshToken === undefined || idToken === undefined) {
        // SESSION_SECRET changed since the row was written. The row can never be read again.
        remove.run(idHash);
        return undefined;
      }
      return {
        user: { id: row.user_id, username: row.username, roles: JSON.parse(row.roles) as Role[] },
        tokens: { accessToken, refreshToken, idToken, accessExpiresAt: instant(row.access_expires_at) },
        createdAt: instant(row.created_at),
        lastUsedAt: instant(row.last_used_at),
      };
    },
    updateTokens(id, tokens) {
      updateTokens.run(...sealed(tokens), hashSessionId(id));
    },
    updateUser(id, user) {
      updateUser.run(user.id, user.username, JSON.stringify(user.roles), hashSessionId(id));
    },
    markUsed(id, now) {
      markUsed.run(milliseconds(now), hashSessionId(id));
    },
    delete(id) {
      remove.run(hashSessionId(id));
    },
    deleteUnusedSince(before) {
      return Number(removeUnused.run(milliseconds(before)).changes);
    },
  };
};

import { SESSION_DB_PATH, SESSION_SECRET } from '$app/env/private';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { clock } from '../clock.ts';
import { createSealer, type Sealer } from './seal.ts';
import { openSessionStore, type SessionStore } from './store.ts';

/** How long a session lives without being used: the idle life of an offline session in the realm. */
export const SESSION_IDLE_DAYS = 30;

const IN_MEMORY = ':memory:';

let sealer: Sealer | undefined;
let store: SessionStore | undefined;

/** The sealer of the server, whose keys come from `SESSION_SECRET`. */
export const getSealer = (): Sealer => (sealer ??= createSealer(SESSION_SECRET));

/** The session store of the server, in the file named by `SESSION_DB_PATH`. The first call opens the file. */
export const getSessionStore = (): SessionStore => {
  if (store === undefined) {
    if (SESSION_DB_PATH !== IN_MEMORY) mkdirSync(dirname(SESSION_DB_PATH), { recursive: true });
    store = openSessionStore(new DatabaseSync(SESSION_DB_PATH), getSealer());
  }
  return store;
};

export const deleteUnusedSessions = (): number =>
  getSessionStore().deleteUnusedSince(clock.now().subtract({ hours: SESSION_IDLE_DAYS * 24 }));

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

/** Opens the session file, and deletes the unused sessions now and once a day. */
export const startSessionStore = (): void => {
  deleteUnusedSessions();
  // unref(): the timer alone must not keep the process alive when the server stops.
  setInterval(deleteUnusedSessions, DAY_IN_MILLISECONDS).unref();
};

/** Closes nothing and forgets the opened store, so that the next call opens a new one. For tests on a database in memory. */
export const forgetSessionStore = (): void => {
  store = undefined;
};

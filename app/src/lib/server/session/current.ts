import type { Cookies } from '@sveltejs/kit';
import { clock } from '../clock.ts';
import { newSessionId } from './seal.ts';
import { getSessionStore, SESSION_IDLE_DAYS } from './sessions.ts';
import type { Role, SessionTokens, SessionUser, StoredSession } from './store.ts';

/** What a request knows of its session: the user, never a token nor the id of the session. */
export interface CurrentSession {
  userId: string;
  username: string;
  roles: Role[];
}

export const SESSION_COOKIE = 'plantaludum_session';

const cookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'lax',
  maxAge: SESSION_IDLE_DAYS * 24 * 60 * 60,
} as const;

// The id of a session stays out of `event.locals`, so that no code can send it to the browser
// by returning the session.
const ids = new WeakMap<CurrentSession, string>();

const current = (id: string, user: SessionUser): CurrentSession => {
  const session = { userId: user.id, username: user.username, roles: user.roles };
  ids.set(session, id);
  return session;
};

export const sessionIdOf = (session: CurrentSession): string | undefined => ids.get(session);

/** Copies the user the API named after a renewal into the session of the request in progress. */
export const refreshCurrentSession = (session: CurrentSession, user: SessionUser): void => {
  session.userId = user.id;
  session.username = user.username;
  session.roles = user.roles;
};

const usedOnAnEarlierDay = (stored: StoredSession, now: Temporal.Instant): boolean =>
  Temporal.PlainDate.compare(
    stored.lastUsedAt.toZonedDateTimeISO('UTC').toPlainDate(),
    now.toZonedDateTimeISO('UTC').toPlainDate(),
  ) < 0;

/**
 * The session the cookie of the request names, read from the session file without a network call.
 * A cookie that names no session is removed. A session used on an earlier day gets its cookie for
 * 30 more days.
 */
export const loadCurrentSession = (cookies: Cookies): CurrentSession | null => {
  const id = cookies.get(SESSION_COOKIE);
  if (id === undefined) return null;
  const store = getSessionStore();
  const stored = store.read(id);
  if (stored === undefined) {
    cookies.delete(SESSION_COOKIE, { path: cookieOptions.path });
    return null;
  }
  const now = clock.now();
  if (usedOnAnEarlierDay(stored, now)) {
    store.markUsed(id, now);
    cookies.set(SESSION_COOKIE, id, cookieOptions);
  }
  return current(id, stored.user);
};

/** Creates the session of `user` and gives its cookie to the browser. */
export const openSession = (cookies: Cookies, user: SessionUser, tokens: SessionTokens): CurrentSession => {
  const id = newSessionId();
  getSessionStore().create(id, { user, tokens }, clock.now());
  cookies.set(SESSION_COOKIE, id, cookieOptions);
  return current(id, user);
};

/** Removes the session cookie from the browser. The row of the session is deleted by the caller. */
export const removeSessionCookie = (cookies: Cookies): void => {
  cookies.delete(SESSION_COOKIE, { path: cookieOptions.path });
};

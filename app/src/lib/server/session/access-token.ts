import { getRequestEvent } from '$app/server';
import * as oidc from 'openid-client';
import { getRealm } from '../auth/realm.ts';
import { tokensOf } from '../auth/tokens.ts';
import { readUser } from '../auth/user.ts';
import { clock } from '../clock.ts';
import { refreshCurrentSession, removeSessionCookie, sessionIdOf, type CurrentSession } from './current.ts';
import { getSessionStore } from './sessions.ts';
import type { SessionUser, StoredSession } from './store.ts';

/** A token that expires sooner than this is renewed before it is used. */
const EXPIRY_MARGIN = { seconds: 30 } as const;
/** After a renewal failed without a refusal, no renewal is tried for the session for this long. */
const PAUSE_AFTER_FAILURE = { seconds: 30 } as const;

type Renewal =
  | { outcome: 'renewed'; accessToken: string; user: SessionUser | undefined }
  | { outcome: 'refused' }
  | { outcome: 'failed' };

// One process serves the app, so the renewal in progress and the pause of a session are kept in
// memory. A second instance would renew the same session at the same time.
const renewals = new Map<string, Promise<Renewal>>();
const pausedUntil = new Map<string, Temporal.Instant>();

const REFUSAL_STATUSES = [400, 401];

/** Whether Keycloak refused the session, as opposed to failing to answer about it. */
const isRefusal = (error: unknown): boolean => {
  if (error instanceof oidc.ResponseBodyError) {
    return error.error === 'invalid_grant' || REFUSAL_STATUSES.includes(error.status);
  }
  // An error answer whose body is not an OAuth error: openid-client gives the answer as the cause.
  return error instanceof Error && error.cause instanceof Response && REFUSAL_STATUSES.includes(error.cause.status);
};

const renew = async (id: string, stored: StoredSession): Promise<Renewal> => {
  const store = getSessionStore();
  let accessToken: string;
  try {
    const response = await oidc.refreshTokenGrant(await getRealm(), stored.tokens.refreshToken);
    const tokens = tokensOf(response, clock.now(), stored.tokens);
    store.updateTokens(id, tokens);
    accessToken = tokens.accessToken;
  } catch (error) {
    if (isRefusal(error)) {
      store.delete(id);
      return { outcome: 'refused' };
    }
    pausedUntil.set(id, clock.now().add(PAUSE_AFTER_FAILURE));
    console.error('The renewal of a session failed without a refusal: the session is kept.', error);
    return { outcome: 'failed' };
  }
  pausedUntil.delete(id);
  try {
    const user = await readUser(accessToken);
    store.updateUser(id, user);
    return { outcome: 'renewed', accessToken, user };
  } catch (error) {
    console.error('The user of a renewed session could not be read: the session keeps its previous user.', error);
    return { outcome: 'renewed', accessToken, user: undefined };
  }
};

/** Makes the request in progress a guest request when it runs for `session`. */
const endCurrentSession = (session: CurrentSession): void => {
  let event;
  try {
    event = getRequestEvent();
  } catch {
    return;
  }
  if (event.locals.session !== session) return;
  event.locals.session = null;
  try {
    removeSessionCookie(event.cookies);
  } catch {
    // The headers of the answer are already sent. The next request finds a cookie without a
    // session, and removes it.
  }
};

/**
 * The access token of `session`, renewed when it has expired or is about to. This is the only way
 * to a token.
 *
 * It resolves with `undefined` when the request must go on without a token: Keycloak refused the
 * session, which then ends, or the renewal failed for another reason, and the session is kept.
 * Simultaneous calls for one session share one renewal.
 *
 * `fresh` renews a token that has not expired, after the API refused it.
 */
export const getAccessToken = async (session: CurrentSession, { fresh = false } = {}): Promise<string | undefined> => {
  const id = sessionIdOf(session);
  if (id === undefined) return undefined;
  const stored = getSessionStore().read(id);
  if (stored === undefined) {
    endCurrentSession(session);
    return undefined;
  }
  const now = clock.now();
  const usableUntil = stored.tokens.accessExpiresAt.subtract(EXPIRY_MARGIN);
  if (!fresh && Temporal.Instant.compare(now, usableUntil) < 0) return stored.tokens.accessToken;

  let renewal = renewals.get(id);
  if (renewal === undefined) {
    const pause = pausedUntil.get(id);
    if (pause !== undefined && Temporal.Instant.compare(now, pause) < 0) return undefined;
    renewal = renew(id, stored).finally(() => renewals.delete(id));
    renewals.set(id, renewal);
  }
  const result = await renewal;
  if (result.outcome === 'refused') {
    endCurrentSession(session);
    return undefined;
  }
  if (result.outcome === 'failed') return undefined;
  if (result.user !== undefined) refreshCurrentSession(session, result.user);
  return result.accessToken;
};

/** Forgets the renewals in progress and the pauses. For tests. */
export const forgetRenewals = (): void => {
  renewals.clear();
  pausedUntil.clear();
};

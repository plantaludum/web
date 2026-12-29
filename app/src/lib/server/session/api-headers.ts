import { getRequestEvent } from '$app/server';
import type { HeadersProvider } from '@plantaludum/api-sdk';
import { getAccessToken } from './access-token.ts';

/**
 * The headers of a request to the API: the token of the session of the request in progress, and
 * nothing for a guest or for a call made outside a request.
 */
export const sessionHeaders: HeadersProvider = async ({ fresh }) => {
  let event;
  try {
    event = getRequestEvent();
  } catch {
    return undefined;
  }
  const session = event.locals.session;
  if (session === null) return undefined;
  const accessToken = await getAccessToken(session, { fresh });
  return accessToken === undefined ? undefined : { authorization: `Bearer ${accessToken}` };
};

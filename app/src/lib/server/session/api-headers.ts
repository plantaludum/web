import { getRequestEvent } from '$app/server';
import type { HeadersProvider } from '@plantaludum/api-sdk';
import type { RequestEvent } from '@sveltejs/kit';
import { getAccessToken } from './access-token.ts';

/**
 * The address of the visitor of the request in progress. The API counts its rate limits by
 * client address, and every request to the API leaves this server: without the header, all the
 * visitors would share one limit.
 */
const visitorAddress = (event: RequestEvent): Record<string, string> => {
  try {
    return { 'x-forwarded-for': event.getClientAddress() };
  } catch {
    // The adapter throws when the header it reads the address from is missing, which happens
    // for a request that did not come through the proxy. The API then counts this server.
    return {};
  }
};

/**
 * The headers of a request to the API: the address of the visitor of the request in progress,
 * and the token of its session for a signed-in user. Nothing for a call made outside a request.
 */
export const sessionHeaders: HeadersProvider = async ({ fresh }) => {
  let event;
  try {
    event = getRequestEvent();
  } catch {
    return undefined;
  }
  const address = visitorAddress(event);
  const session = event.locals.session;
  if (session === null) return address;
  const accessToken = await getAccessToken(session, { fresh });
  return accessToken === undefined ? address : { ...address, authorization: `Bearer ${accessToken}` };
};

import { building } from '$app/env';
import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import { hardened } from '#lib/server/response-headers.ts';
import { loadCurrentSession, SESSION_COOKIE } from '#lib/server/session/current.ts';
import { startSessionStore } from '#lib/server/session/sessions.ts';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';

export const init: ServerInit = () => {
  if (typeof globalThis.Temporal === 'undefined') {
    throw new Error('This runtime has no Temporal: start the server with Node 26 or later.');
  }
  // The build has no session file and no secret to open it with.
  if (!building) startSessionStore();
};

export const handle: Handle = async ({ event, resolve }) => {
  // The files of the heading typeface are the same for every visitor: a cache may keep them, also
  // when the request carries a session cookie.
  const shared = event.url.pathname.startsWith('/fonts/');
  const personal =
    !shared && (event.cookies.get(SESSION_COOKIE) !== undefined || event.url.pathname.startsWith('/auth/'));
  event.locals.session = loadCurrentSession(event.cookies);

  const response = await paraglideMiddleware(event.request, ({ request, locale }) =>
    resolve(
      { ...event, request },
      {
        transformPageChunk: ({ html }) => html.replace('%lang%', locale).replace('%dir%', getTextDirection(locale)),
      },
    ),
  );
  return hardened(response, { personal });
};

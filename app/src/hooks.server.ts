import { getTextDirection } from '#lib/paraglide/runtime.js';
import { paraglideMiddleware } from '#lib/paraglide/server.js';
import type { Handle, ServerInit } from '@sveltejs/kit/hooks';

export const init: ServerInit = () => {
  if (typeof globalThis.Temporal === 'undefined') {
    throw new Error('This runtime has no Temporal: start the server with Node 26 or later.');
  }
};

export const handle: Handle = ({ event, resolve }) =>
  paraglideMiddleware(event.request, ({ request, locale }) =>
    resolve(
      { ...event, request },
      {
        transformPageChunk: ({ html }) => html.replace('%lang%', locale).replace('%dir%', getTextDirection(locale)),
      },
    ),
  );

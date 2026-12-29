import type { CurrentSession } from '#lib/server/session/current.ts';

declare global {
  namespace App {
    interface Locals {
      /** The session of the request, or `null` for a guest. Filled by `hooks.server.ts`. */
      session: CurrentSession | null;
    }
  }
}

export {};

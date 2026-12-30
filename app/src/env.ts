import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';

type Schema<T> = (value: string | undefined) => T;

// The build runs without a deployment environment, so a variable is only validated at start.
const atStart = <T>(schema: Schema<T>): Schema<T | string> => (building ? (value) => value ?? '' : schema);

const httpUrl =
  (example: string): Schema<string> =>
  (value) => {
    // URL.canParse() alone accepts `localhost:8095/realms`, which it reads as the scheme `localhost:`.
    if (!value || !URL.canParse(value) || !/^https?:$/.test(new URL(value).protocol)) {
      throw new Error(`expected an http or https address, for example ${example}`);
    }
    return value;
  };

const required =
  (what: string): Schema<string> =>
  (value) => {
    if (!value) throw new Error(`expected ${what}`);
    return value;
  };

const withDefault =
  (fallback: string): Schema<string> =>
  (value) =>
    value || fallback;

const SESSION_SECRET_BYTES = 32;

// atob() and not Buffer: SvelteKit can evaluate this module in the browser for the public variables.
const base64Bytes = (value: string): number | undefined => {
  try {
    return atob(value.replaceAll('-', '+').replaceAll('_', '/')).length;
  } catch {
    return undefined;
  }
};

const sessionSecret: Schema<string> = (value) => {
  const bytes = value ? base64Bytes(value) : undefined;
  if (bytes === undefined || bytes < SESSION_SECRET_BYTES) {
    throw new Error(`expected at least ${SESSION_SECRET_BYTES} random bytes in base64`);
  }
  return value as string;
};

export const variables = defineEnvVars({
  API_URL: {
    description: 'Address of the Plantaludum API, without a path. Read by the server only.',
    schema: atStart(httpUrl('http://localhost:8081')),
  },
  KEYCLOAK_ISSUER_URL: {
    description: 'Address of the Keycloak realm the app signs in with.',
    schema: atStart(httpUrl('http://localhost:8095/realms/plantaludum')),
  },
  KEYCLOAK_CLIENT_ID: {
    description: 'Client of the app in the realm.',
    schema: withDefault('plantaludum-web'),
  },
  KEYCLOAK_CLIENT_SECRET: {
    description: 'Secret of the client, read in the console of Keycloak.',
    schema: atStart(required('the secret of the Keycloak client')),
  },
  SESSION_SECRET: {
    description: 'Key that encrypts the stored tokens and seals the cookies of a sign-in. Random bytes in base64.',
    schema: atStart(sessionSecret),
  },
  SESSION_DB_PATH: {
    description: 'Path of the SQLite file that holds the sessions.',
    schema: withDefault('data/sessions.sqlite'),
  },
  SATOSHI_DIR: {
    description: 'Folder of the files of Satoshi that were downloaded after the build.',
    schema: withDefault('static/fonts/satoshi'),
  },
  BUILD_COMMIT: {
    description: 'Commit the running build was made from. Set by the image; `development` when it is left out.',
    schema: withDefault('development'),
  },
});

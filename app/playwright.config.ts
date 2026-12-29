import { defineConfig, devices } from '@playwright/test';
import { existsSync } from 'node:fs';

const port = 4173;
const origin = `http://localhost:${port}`;

// `npm run test:e2e:session` sets it. The session tests need the Keycloak and the API of the
// `api` repository; the other tests need nothing, and must keep passing without them.
const session = process.env.PLAYWRIGHT_SESSION === '1';

// A key that protects nothing: the sessions of a run live in memory and end with its server.
const SESSION_SECRET = 'dGhlLXNlY3JldC1vZi10aGUtZTJlLXRlc3RzLTMyYnk=';

if (session && existsSync('.env')) process.loadEnvFile('.env');

const backend = session
  ? {
      API_URL: process.env.API_URL ?? 'http://localhost:8081',
      KEYCLOAK_ISSUER_URL: process.env.KEYCLOAK_ISSUER_URL ?? 'http://localhost:8095/realms/plantaludum',
      KEYCLOAK_CLIENT_ID: process.env.KEYCLOAK_CLIENT_ID ?? 'plantaludum-web',
      // The server refuses to start without a secret. With this one it starts, and
      // e2e/session/global-setup.ts stops the run with the way to set the real one.
      KEYCLOAK_CLIENT_SECRET: process.env.KEYCLOAK_CLIENT_SECRET || 'not-set',
    }
  : {
      // Addresses nothing listens on: the tests of this project prove that the app serves guests
      // without the API and without Keycloak.
      API_URL: 'http://localhost:9',
      KEYCLOAK_ISSUER_URL: 'http://localhost:9/realms/plantaludum',
      KEYCLOAK_CLIENT_ID: 'plantaludum-web',
      KEYCLOAK_CLIENT_SECRET: 'not-used',
    };

// The check before the session tests reads the same values as the server under test.
Object.assign(process.env, backend);

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: origin },
  globalSetup: session ? './e2e/session/global-setup.ts' : undefined,
  projects: session
    ? [{ name: 'session', testDir: 'e2e/session', use: devices['Desktop Chrome'] }]
    : [{ name: 'chromium', testIgnore: 'session/**', use: devices['Desktop Chrome'] }],
  webServer: {
    // The tests run against the built app: the scripts at the root build it first.
    command: 'node build',
    url: `${origin}/en`,
    reuseExistingServer: false,
    env: {
      PORT: String(port),
      // adapter-node assumes https without it, and the redirects would leave the test server.
      ORIGIN: origin,
      ...backend,
      SESSION_SECRET,
      SESSION_DB_PATH: ':memory:',
    },
  },
});

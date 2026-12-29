import { defineConfig, devices } from '@playwright/test';

const port = 4173;
const origin = `http://localhost:${port}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { baseURL: origin },
  projects: [{ name: 'chromium', use: devices['Desktop Chrome'] }],
  webServer: {
    // The tests run against the built app: `npm run test:e2e` at the root builds it first.
    command: 'node build',
    url: `${origin}/en`,
    reuseExistingServer: false,
    env: {
      PORT: String(port),
      // adapter-node assumes https without it, and the redirects would leave the test server.
      ORIGIN: origin,
      // The server refuses to start without the address of the API. No test calls it.
      API_URL: 'http://localhost:8080',
    },
  },
});

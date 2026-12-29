import config from '@plantaludum/config/eslint';
import { defineConfig, globalIgnores } from 'eslint/config';

const tiempoRoot = {
  name: '@gobrand/tiempo',
  message: 'Import from @gobrand/tiempo/native: the root entry bundles the Temporal polyfill for every browser.',
};

const apiClient = {
  name: '@plantaludum/api-sdk',
  message:
    'The browser never calls the API: import the client from #lib/server/api.ts, in src/lib/server/ or in a *.remote.ts module. Schemas and types come from @plantaludum/api-sdk/schemas.',
};

export default defineConfig(
  globalIgnores(['src/lib/paraglide/']),
  config,
  { rules: { 'no-restricted-imports': ['error', { paths: [tiempoRoot, apiClient] }] } },
  {
    files: ['src/lib/server/**', 'src/**/*.remote.ts'],
    rules: { 'no-restricted-imports': ['error', { paths: [tiempoRoot] }] },
  },
);

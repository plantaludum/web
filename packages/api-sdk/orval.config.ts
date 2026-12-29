import { defineConfig } from 'orval';

// Orval types the avatar answer as a Blob (`image/svg+xml`) but mocks it as a string, which does
// not compile. Its `MockData` type only admits JSON values, hence the cast.
const avatarMock = (() => new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type: 'image/svg+xml' })) as never;

export default defineConfig({
  api: {
    input: { target: './openapi/api-docs.json' },
    output: {
      client: 'fetch',
      mode: 'split',
      target: './src/generated/client.ts',
      schemas: { path: './src/generated/model', type: 'zod' },
      mock: { generators: [{ type: 'msw' }, { type: 'faker' }] },
      clean: true,
      formatter: 'prettier',
      override: {
        mutator: { path: './src/fetch.ts', name: 'apiFetch' },
        fetch: { includeHttpResponseReturnType: false },
        zod: { version: 4 },
        operations: {
          getUserAvatar: { mock: { data: avatarMock } },
        },
      },
    },
  },
});

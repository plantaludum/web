import { paraglideVitePlugin } from '@inlang/paraglide-js';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

const chromium = (reducedMotion: 'reduce' | 'no-preference') => ({
  enabled: true,
  headless: true,
  provider: playwright({ contextOptions: { reducedMotion } }),
  instances: [{ browser: 'chromium' as const }],
});

const reducedMotionTests = 'src/**/*.reduced-motion.svelte.test.ts';

export default defineConfig({
  plugins: [
    tailwindcss(),
    // The compiler options are in project.inlang/paraglide.config.ts, which the CLI reads too.
    paraglideVitePlugin({ project: './project.inlang' }),
    sveltekit({
      adapter: adapter(),
      compilerOptions: { experimental: { async: true } },
      experimental: { remoteFunctions: true },
      // src/lib/server/response-headers.ts adds the origin of Keycloak to `form-action` at start.
      csp: {
        directives: {
          'default-src': ['self'],
          'script-src': ['self'],
          'style-src': ['self', 'unsafe-inline'],
          'img-src': ['self', 'data:'],
          'connect-src': ['self'],
          'frame-ancestors': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
        },
      },
    }),
  ],
  // Without it, Vite finds the package during the first component test that uses it, and reloads the test.
  optimizeDeps: { include: ['idb'] },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'server',
          environment: 'node',
          include: ['src/**/*.test.ts'],
          exclude: ['src/**/*.svelte.test.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'client',
          include: ['src/**/*.svelte.test.ts'],
          exclude: [reducedMotionTests],
          browser: chromium('no-preference'),
        },
      },
      {
        extends: true,
        test: {
          name: 'client-reduced-motion',
          include: [reducedMotionTests],
          browser: chromium('reduce'),
        },
      },
    ],
  },
});

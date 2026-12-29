import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';
import { defineConfig, type TestProjectInlineConfiguration } from 'vitest/config';

const chromium = (reducedMotion: 'reduce' | 'no-preference') => ({
  enabled: true,
  headless: true,
  provider: playwright({ contextOptions: { reducedMotion } }),
  instances: [{ browser: 'chromium' as const }],
});

/**
 * Every story, its play function and its accessibility checks, in one theme. Without motion, so that
 * the contrast of a surface is never measured in the middle of its opening animation.
 */
const stories = (theme: 'light' | 'dark'): TestProjectInlineConfiguration => ({
  extends: true,
  plugins: [storybookTest({ configDir: path.join(import.meta.dirname, '.storybook'), initialGlobals: { theme } })],
  test: { name: `stories-${theme}`, browser: chromium('reduce') },
});

/**
 * Vite prepares a dependency the first time a file imports it, and then reloads the page, which fails
 * the tests that are running. Here it prepares them all before the first test.
 */
const optimizeDeps = {
  entries: ['src/**/*.{svelte,ts}', '.storybook/*.{svelte,ts}'],
};

const reducedMotionTests = 'src/**/*.reduced-motion.svelte.test.ts';

export default defineConfig({
  plugins: [tailwindcss(), svelte()],
  optimizeDeps,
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
          setupFiles: ['test/setup.ts'],
          browser: chromium('no-preference'),
        },
      },
      {
        extends: true,
        test: {
          name: 'client-reduced-motion',
          include: [reducedMotionTests],
          setupFiles: ['test/setup.ts'],
          browser: chromium('reduce'),
        },
      },
      stories('light'),
      stories('dark'),
    ],
  },
});

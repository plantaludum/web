import { defineMain } from '@storybook/svelte-vite/node';
import { existsSync } from 'node:fs';
import path from 'node:path';

const publicDir = path.join(import.meta.dirname, 'public');

export default defineMain({
  framework: '@storybook/svelte-vite',
  stories: ['../src/**/*.stories.svelte'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  staticDirs: existsSync(publicDir) ? [publicDir] : [],
});

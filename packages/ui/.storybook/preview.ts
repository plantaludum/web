import type { Preview } from '@storybook/svelte-vite';
import '../src/lib/styles.css';

const preview: Preview = {
  parameters: {
    a11y: { test: 'error' },
  },
};

export default preview;

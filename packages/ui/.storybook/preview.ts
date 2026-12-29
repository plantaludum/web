import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/svelte-vite';
import { configure } from 'storybook/test';
import '../src/lib/theme.css';
import './docs.css';
import './fonts.css';
import StoryFrame from './StoryFrame.svelte';

// How long `waitFor` and `findBy` wait. A machine that runs every story at once can need over a second.
configure({ asyncUtilTimeout: 5000 });

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  // One documentation page per component, written from its stories and its props.
  tags: ['autodocs'],
  parameters: {
    a11y: { test: 'error' },
    layout: 'fullscreen',
  },
  globalTypes: {
    theme: {
      description: 'Theme',
      toolbar: {
        icon: 'contrast',
        dynamicTitle: true,
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
        ],
      },
    },
    locale: {
      description: 'Language of the labels',
      toolbar: {
        icon: 'globe',
        dynamicTitle: true,
        items: [
          { value: 'en', title: 'English' },
          { value: 'fr', title: 'Français' },
        ],
      },
    },
  },
  initialGlobals: { theme: 'light', locale: 'en' },
  decorators: [
    (_, { globals }) => ({
      Component: StoryFrame,
      props: { theme: globals.theme as 'light' | 'dark', locale: globals.locale as 'en' | 'fr' },
    }),
  ],
});

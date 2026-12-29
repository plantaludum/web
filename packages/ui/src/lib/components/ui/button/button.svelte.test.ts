import { createRawSnippet } from 'svelte';
import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { Button } from './index.js';

const label = (text: string) => createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

it('renders a button with its accessible name', async () => {
  const screen = await render(Button, { children: label('Save') });

  await expect.element(screen.getByRole('button', { name: 'Save' })).toBeVisible();
});

it('renders a link when it has an address', async () => {
  const screen = await render(Button, { href: '/fr', children: label('Accueil') });

  await expect.element(screen.getByRole('link', { name: 'Accueil' })).toHaveAttribute('href', '/fr');
});

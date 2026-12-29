import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { Spinner } from './index.js';

it('turns, and changes the length of its arc', async () => {
  const screen = await render(Spinner);

  await expect.element(screen.getByRole('status', { name: 'Loading' })).toBeVisible();
  const names = document.getAnimations().map((animation) => (animation as CSSAnimation).animationName);
  expect(names.sort()).toEqual(['spinner-dash', 'spinner-turn']);
});

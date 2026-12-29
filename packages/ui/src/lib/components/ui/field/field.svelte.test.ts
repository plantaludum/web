import { expect, it } from 'vitest';
import { render } from 'vitest-browser-svelte';
import FieldHarness from '../../../../../test/FieldHarness.svelte';

it('announces a field in error as invalid, with its label and its message', async () => {
  const screen = await render(FieldHarness, { error: 'This plant is not in the reference.' });
  const input = screen.getByRole('textbox', { name: 'Name of the plant' });

  await expect.element(input).toBeInvalid();
  await expect.element(input).toHaveAccessibleDescription('This plant is not in the reference.');
  expect(screen.getByRole('alert').element().querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
});

it('goes back to normal once the error is removed', async () => {
  const screen = await render(FieldHarness, { error: 'This plant is not in the reference.' });
  const input = screen.getByRole('textbox', { name: 'Name of the plant' });
  const border = getComputedStyle(input.element()).borderColor;
  await screen.rerender({ error: undefined });

  await expect.element(input).not.toBeInvalid();
  await expect.element(input).toHaveAccessibleDescription('');
  await expect.element(screen.getByRole('alert')).not.toBeInTheDocument();
  await expect.poll(() => getComputedStyle(input.element()).borderColor).not.toBe(border);
});

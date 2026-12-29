import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import ReferenceForm from './ReferenceForm.svelte';
import type { SubmitResult } from './reference-form.ts';

it('shows the error of an invalid value on its field', async () => {
  const submit = vi.fn(async (): Promise<SubmitResult> => {});
  const screen = await render(ReferenceForm, { submit });
  const message = screen.getByRole('textbox', { name: 'Message' });

  await message.fill('Too short');
  await screen.getByRole('button', { name: 'Send' }).click();

  await expect.element(message).toHaveAccessibleDescription('Write at least 10 characters.');
  await expect.element(message).toHaveAttribute('aria-invalid', 'true');
  // The alert of the `field` component: the message is not told by its colour alone.
  const alert = screen.getByRole('alert');
  await expect.element(alert).toHaveTextContent('Write at least 10 characters.');
  expect(alert.element().querySelector('svg')).not.toBeNull();
  expect(submit).not.toHaveBeenCalled();
});

it('calls the submit function once with the parsed value', async () => {
  const submit = vi.fn(async (): Promise<SubmitResult> => {});
  const screen = await render(ReferenceForm, { submit });

  await screen.getByRole('combobox', { name: 'Kind of feedback' }).selectOptions('Bug');
  await screen.getByRole('textbox', { name: 'Message' }).fill('  The photo of the oak is upside down.  ');
  await screen.getByRole('button', { name: 'Send' }).click();

  await vi.waitFor(() => expect(submit).toHaveBeenCalledOnce());
  expect(submit).toHaveBeenCalledWith({ type: 'bug', message: 'The photo of the oak is upside down.' });
  await expect.element(screen.getByRole('textbox', { name: 'Message' })).toHaveAttribute('aria-invalid', 'false');
});

it('shows an error returned by the submit function on its field', async () => {
  const submit = vi.fn(async (): Promise<SubmitResult> => ({
    fieldErrors: { message: 'This message was already sent.' },
  }));
  const screen = await render(ReferenceForm, { submit });
  const message = screen.getByRole('textbox', { name: 'Message' });

  await message.fill('The photo of the oak is upside down.');
  await screen.getByRole('button', { name: 'Send' }).click();

  await expect.element(message).toHaveAccessibleDescription('This message was already sent.');
  expect(submit).toHaveBeenCalledOnce();
});

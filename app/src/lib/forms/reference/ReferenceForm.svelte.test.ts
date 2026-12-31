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
  expect(submit).toHaveBeenCalledWith({
    type: 'bug',
    title: '',
    area: '',
    message: 'The photo of the oak is upside down.',
    contactAllowed: false,
    detailsAttached: true,
  });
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

it('sends the value of every field', async () => {
  const submit = vi.fn(async (): Promise<SubmitResult> => {});
  const screen = await render(ReferenceForm, { submit });

  await screen.getByRole('combobox', { name: 'Kind of feedback' }).selectOptions('Improvement');
  await screen.getByRole('textbox', { name: 'Title' }).fill('Photo of the oak');
  await screen.getByRole('combobox', { name: 'Part of the app' }).click();
  await screen.getByRole('option', { name: 'Species' }).click();
  await screen.getByRole('textbox', { name: 'Message' }).fill('The photo of the oak is upside down.');
  await screen.getByRole('checkbox', { name: 'You can contact me about this feedback' }).click();
  await screen.getByRole('switch', { name: 'Attach the technical details' }).click();
  await screen.getByRole('button', { name: 'Send' }).click();

  await vi.waitFor(() => expect(submit).toHaveBeenCalledOnce());
  expect(submit).toHaveBeenCalledWith({
    type: 'improvement',
    title: 'Photo of the oak',
    area: 'species',
    message: 'The photo of the oak is upside down.',
    contactAllowed: true,
    detailsAttached: false,
  });
});

it('ties an error to a control placed in the generic field, and focuses it', async () => {
  const submit = vi.fn(async (): Promise<SubmitResult> => ({ fieldErrors: { area: 'This part is closed.' } }));
  const screen = await render(ReferenceForm, { submit });
  const area = screen.getByRole('combobox', { name: 'Part of the app' });

  await screen.getByRole('textbox', { name: 'Message' }).fill('The photo of the oak is upside down.');
  await screen.getByRole('button', { name: 'Send' }).click();

  await expect.element(area).toHaveAccessibleDescription('This part is closed.');
  await expect.element(area).toHaveAttribute('aria-invalid', 'true');
  await expect.element(area).toHaveFocus();
});

it('shows that a submission is in progress, and sends it once', async () => {
  const answer = Promise.withResolvers<SubmitResult>();
  const submit = vi.fn(() => answer.promise);
  const screen = await render(ReferenceForm, { submit });
  const send = screen.getByRole('button', { name: 'Send' });

  await screen.getByRole('textbox', { name: 'Message' }).fill('The photo of the oak is upside down.');
  await send.click();
  await expect.element(send).toHaveAttribute('aria-busy', 'true');
  await expect.element(screen.getByText('Sending in progress')).toBeInTheDocument();
  (send.element() as HTMLButtonElement).click();

  answer.resolve();
  await expect.element(send).toHaveAttribute('aria-busy', 'false');
  await expect.element(screen.getByText('Sending in progress')).not.toBeInTheDocument();
  expect(submit).toHaveBeenCalledOnce();
});

import { describe, expect, it, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { renderPendingTestForm, renderTestForm } from '../testing/test-form.ts';
import TestForm from '../testing/TestForm.svelte';

describe('form error that belongs to no field', () => {
  it('Submission refused for a reason that belongs to no field', async () => {
    const { name, send, alert } = await renderTestForm({ formError: 'The garden is closed.' });
    await name.fill('Carl');
    await send.click();

    await expect.element(alert).toHaveTextContent('The garden is closed.');
    expect(alert.element().querySelector('svg')).not.toBeNull();
    await expect.element(name).toHaveValue('Carl');
  });

  it('Submission that fails unexpectedly', async () => {
    const { submit, name, send, alert } = await renderTestForm();
    submit.mockRejectedValue(new Error('Network down'));
    await name.fill('Carl');
    await send.click();

    await expect.element(alert).toHaveTextContent('The form could not be sent. Try again in a moment.');
    await expect.element(name).toHaveValue('Carl');
  });

  it('New submission after a form error', async () => {
    const { submit, send, alert, answer } = await renderPendingTestForm();
    await send.click();
    await vi.waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
    answer({ formError: 'The garden is closed.' });
    await expect.element(alert).toHaveTextContent('The garden is closed.');

    await send.click();
    await vi.waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
    await expect.element(alert).not.toBeInTheDocument();
    answer({ formError: 'The garden is closed.' });
    await expect.element(alert).toHaveTextContent('The garden is closed.');

    await send.click();
    await vi.waitFor(() => expect(submit).toHaveBeenCalledTimes(3));
    answer();
    await expect.element(send).toHaveAttribute('aria-busy', 'false');
    await expect.element(alert).not.toBeInTheDocument();
  });

  it('keeps the message until the next submission, even when a field changes', async () => {
    const { name, send, alert } = await renderTestForm({ formError: 'The garden is closed.' });
    await send.click();
    await expect.element(alert).toBeVisible();

    await name.fill('Carl');
    await userEvent.tab();

    await expect.element(alert).toHaveTextContent('The garden is closed.');
  });
});

it('is left out of a form that does not place it', async () => {
  const submit = vi.fn(async () => ({ formError: 'The garden is closed.' }));
  const screen = await render(TestForm, { submit, withError: false });
  const send = screen.getByRole('button', { name: 'Send' });

  await send.click();
  await vi.waitFor(() => expect(submit).toHaveBeenCalledOnce());
  await expect.element(send).toHaveAttribute('aria-busy', 'false');

  await expect.element(screen.getByText('The garden is closed.')).not.toBeInTheDocument();
});

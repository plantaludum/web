import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { renderPendingTestForm } from '../testing/test-form.ts';

it('Submission in progress', async () => {
  const { send, status } = await renderPendingTestForm();
  await expect.poll(() => status.element().textContent).toBe('');

  await send.click();

  await expect.element(status).toHaveTextContent('Sending in progress');
  await expect.element(send).toHaveAttribute('aria-busy', 'true');
  await expect.element(send).toHaveAttribute('aria-disabled', 'true');
  await expect.element(send).toHaveAccessibleName('Send');
  expect(send.element().querySelector('[data-slot="spinner"]')).not.toBeNull();
});

it('Focus kept during the submission', async () => {
  const { send, answer } = await renderPendingTestForm();
  (send.element() as HTMLButtonElement).focus();
  await userEvent.keyboard('{Enter}');

  await expect.element(send).toHaveAttribute('aria-busy', 'true');
  await expect.element(send).toHaveFocus();
  answer();
  await expect.element(send).toHaveAttribute('aria-busy', 'false');
  await expect.element(send).toHaveFocus();
});

it.each([
  ['accepted', undefined],
  ['refused', { formError: 'The garden is closed.' }],
] as const)('Submission ended: %s', async (_, result) => {
  const { submit, send, status, answer } = await renderPendingTestForm();
  await send.click();
  await expect.element(status).toHaveTextContent('Sending in progress');

  answer(result);

  await expect.poll(() => status.element().textContent).toBe('');
  await expect.element(send).toHaveAttribute('aria-disabled', 'false');
  expect(send.element().querySelector('[data-slot="spinner"]')).toBeNull();
  await send.click();
  await expect.element(status).toHaveTextContent('Sending in progress');
  expect(submit).toHaveBeenCalledTimes(2);
});

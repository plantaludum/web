import { vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import type { SubmitResult } from '../types.ts';
import TestForm, { type TestValue } from './TestForm.svelte';

type Result = SubmitResult<TestValue>;

/** Renders the test form, whose default values are valid. Every submission gets `result`. */
export async function renderTestForm(result?: Result) {
  const submit = vi.fn(async (): Promise<Result> => result);
  return { submit, ...elementsOf(await render(TestForm, { submit })) };
}

/** Renders the test form with a submission that lasts until the test calls `answer` or `fail`. */
export async function renderPendingTestForm() {
  let pending = Promise.withResolvers<Result>();
  const submit = vi.fn(() => {
    pending = Promise.withResolvers<Result>();
    return pending.promise;
  });

  return {
    submit,
    answer: (result?: Result) => pending.resolve(result),
    fail: (error: Error) => pending.reject(error),
    ...elementsOf(await render(TestForm, { submit })),
  };
}

const elementsOf = (screen: Awaited<ReturnType<typeof render<typeof TestForm>>>) => ({
  screen,
  name: screen.getByRole('textbox', { name: 'Name' }),
  city: screen.getByRole('textbox', { name: 'City' }),
  send: screen.getByRole('button', { name: 'Send' }),
  alert: screen.getByRole('alert'),
  status: screen.getByRole('status'),
});

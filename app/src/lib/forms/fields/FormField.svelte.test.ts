import { expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-svelte';
import { renderTestForm } from '../testing/test-form.ts';
import TestForm from '../testing/TestForm.svelte';

it('names a control by its label and describes it by its description', async () => {
  const { name, city } = await renderTestForm();

  await expect.element(name).toHaveAccessibleName('Name');
  await expect.element(name).toHaveAccessibleDescription('As on your profile.');
  await expect.element(name).toHaveAttribute('aria-invalid', 'false');
  await expect.element(city).not.toHaveAttribute('aria-describedby');
});

it('ties the error to the control, before its description', async () => {
  const { name, send, alert } = await renderTestForm();
  await name.fill('C');
  await send.click();

  await expect.element(name).toHaveAttribute('aria-invalid', 'true');
  await expect.element(name).toHaveAccessibleDescription('Write a longer name. As on your profile.');
  expect(alert.element().querySelector('svg')).not.toBeNull();
});

it('gives different identifiers to the same field of two forms', async () => {
  const submit = vi.fn(async () => {});
  const first = await render(TestForm, { submit, label: 'First' });
  const second = await render(TestForm, { submit, label: 'Second' });
  const controlOf = (screen: typeof first, form: string) =>
    screen.getByRole('form', { name: form }).getByRole('textbox', { name: 'Name' });

  await expect.element(controlOf(second, 'Second')).toHaveAccessibleDescription('As on your profile.');
  expect(controlOf(first, 'First').element().id).not.toBe(controlOf(second, 'Second').element().id);
  const ids = [...document.querySelectorAll('[id]')].map(({ id }) => id);
  expect(ids).toEqual([...new Set(ids)]);
});

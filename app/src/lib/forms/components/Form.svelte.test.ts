import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { renderPendingTestForm, renderTestForm } from '../testing/test-form.ts';

it('Second submission while the first one is in progress', async () => {
  const { submit, name, send, answer } = await renderPendingTestForm();
  await send.click();
  await expect.element(send).toHaveAttribute('aria-busy', 'true');

  // A script, because the pointer cannot reach the button.
  (send.element() as HTMLButtonElement).click();
  await name.click();
  await userEvent.keyboard('{Enter}');
  answer();
  await expect.element(send).toHaveAttribute('aria-busy', 'false');

  expect(submit).toHaveBeenCalledOnce();
});

describe('focus after a refused submission', () => {
  it('Invalid values found before the submission', async () => {
    const { submit, name, city, send } = await renderTestForm();
    await city.fill('U');
    await name.fill('C');
    await send.click();

    await expect.element(name).toHaveFocus();
    await expect.element(name).toHaveAccessibleDescription('Write a longer name. As on your profile.');
    await expect.element(city).toHaveAccessibleDescription('Write a longer city.');
    expect(submit).not.toHaveBeenCalled();
  });

  it.each([
    ['city', 'textbox', 'City'],
    ['notes', 'textbox', 'Notes'],
    ['season', 'combobox', 'Season'],
    ['agreed', 'checkbox', 'I agree'],
    ['alerts', 'switch', 'Alerts'],
  ] as const)('Value refused by the server: %s', async (field, role, label) => {
    const { screen, send } = await renderTestForm({ fieldErrors: { [field]: 'Refused by the server.' } });
    const control = screen.getByRole(role, { name: label });
    await send.click();

    await expect.element(control).toHaveFocus();
    await expect.element(control).toHaveAttribute('aria-invalid', 'true');
    await expect.element(control).toHaveAccessibleDescription(/^Refused by the server\./);
  });

  it('Refusal that names no field', async () => {
    const { send, alert } = await renderTestForm({ formError: 'The garden is closed.' });
    await send.click();

    await expect.element(alert).toBeVisible();
    await expect.element(send).toHaveFocus();
  });
});

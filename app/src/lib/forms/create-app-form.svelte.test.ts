import { overwriteGetLocale } from '#lib/paraglide/runtime.js';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { userEvent } from 'vitest/browser';
import { renderPendingTestForm, renderTestForm } from './testing/test-form.ts';

describe('submission', () => {
  it('gives the parsed value to the submit function', async () => {
    const { submit, name, send } = await renderTestForm();

    await name.fill('  Carl  ');
    await send.click();

    await vi.waitFor(() => expect(submit).toHaveBeenCalledOnce());
    expect(submit).toHaveBeenCalledWith({
      name: 'Carl',
      city: 'Uppsala',
      notes: '',
      season: 'spring',
      agreed: false,
      alerts: true,
    });
  });

  it('puts the errors that the submit function returns in the state of the form', async () => {
    const { screen, send } = await renderTestForm({
      fieldErrors: { name: 'This name is taken.' },
      formError: 'The garden is closed.',
    });

    await send.click();

    await vi.waitFor(() => {
      const state = screen.component.getState();
      expect(state.errorMap.onSubmit).toBe('The garden is closed.');
      expect(state.fieldMeta.name?.errors).toEqual(['This name is taken.']);
      expect(state.fieldMeta.city?.errors).toEqual([]);
    });
  });

  it.each([
    ['en', 'The form could not be sent. Try again in a moment.'],
    ['fr', 'Le formulaire n’a pas pu être envoyé. Réessayez dans un instant.'],
  ] as const)(
    'shows a general error in %s when the submit function throws, and keeps the values',
    async (locale, text) => {
      overwriteGetLocale(() => locale);
      onTestFinished(() => overwriteGetLocale(() => 'en'));
      const { name, send, alert, fail, submit } = await renderPendingTestForm();

      await name.fill('Carl');
      await send.click();
      await vi.waitFor(() => expect(submit).toHaveBeenCalledOnce());
      fail(new Error('Network down'));

      await expect.element(alert).toHaveTextContent(text);
      await expect.element(name).toHaveValue('Carl');
    },
  );

  it('can be submitted again with the same values after the server refused them', async () => {
    const { submit, send, name } = await renderTestForm({ fieldErrors: { name: 'This name is taken.' } });
    await send.click();
    await expect.element(name).toHaveAttribute('aria-invalid', 'true');

    submit.mockResolvedValue(undefined);
    await send.click();

    await vi.waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
    await expect.element(name).toHaveAttribute('aria-invalid', 'false');
  });
});

describe('Error corrected', () => {
  it('shows no error before the first submission', async () => {
    const { name } = await renderTestForm();

    await name.fill('C');
    await userEvent.tab();

    await expect.element(name).toHaveAttribute('aria-invalid', 'false');
  });

  it('keeps the error of the schema while the value is refused, and drops it once it is valid', async () => {
    const { name, send, alert } = await renderTestForm();
    await name.fill('C');
    await send.click();
    await expect.element(alert).toHaveTextContent('Write a longer name.');

    await name.fill('Ca');
    await userEvent.tab();
    await expect.element(alert).toHaveTextContent('Write a longer name.');
    await expect.element(name).toHaveAttribute('aria-invalid', 'true');

    await name.fill('Carl');
    await expect.element(alert).not.toBeInTheDocument();
    await expect.element(name).toHaveAttribute('aria-invalid', 'false');
    await expect.element(name).toHaveAccessibleDescription('As on your profile.');
  });

  it('keeps an error of the server until its own field changes', async () => {
    const { name, city, send } = await renderTestForm({ fieldErrors: { name: 'This name is taken.' } });
    await send.click();
    await expect.element(name).toHaveFocus();

    await userEvent.tab();
    await city.fill('Lund');
    await expect.element(name).toHaveAccessibleDescription('This name is taken. As on your profile.');

    await name.fill('Carl');
    await expect.element(name).toHaveAttribute('aria-invalid', 'false');
  });
});

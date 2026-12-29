import { overwriteGetLocale } from '#lib/paraglide/runtime.js';
import { expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import LanguageSwitch from './LanguageSwitch.svelte';

it('names French in French on an English page', async () => {
  overwriteGetLocale(() => 'en');

  const screen = await render(LanguageSwitch, { pathname: '/en/quizzes' });
  const link = screen.getByRole('link', { name: 'Français' });

  await expect.element(link).toHaveAttribute('href', '/fr/quizzes');
  await expect.element(link).toHaveAttribute('lang', 'fr');
});

it('names English in English on a French page', async () => {
  overwriteGetLocale(() => 'fr');

  const screen = await render(LanguageSwitch, { pathname: '/fr' });

  await expect.element(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/en');
});

it('is reached with the keyboard', async () => {
  overwriteGetLocale(() => 'en');
  const screen = await render(LanguageSwitch, { pathname: '/en' });

  await userEvent.tab();

  await expect.element(screen.getByRole('link', { name: 'Français' })).toHaveFocus();
});

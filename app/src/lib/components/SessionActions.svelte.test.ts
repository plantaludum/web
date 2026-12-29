import { overwriteGetLocale } from '#lib/paraglide/runtime.js';
import { describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import SessionActions from './SessionActions.svelte';

const texts = {
  en: {
    label: 'Account',
    signIn: 'Sign in',
    signUp: 'Create an account',
    signedInAs: 'Signed in as',
    signOut: 'Sign out',
  },
  fr: {
    label: 'Compte',
    signIn: 'Se connecter',
    signUp: 'Créer un compte',
    signedInAs: 'Connecté en tant que',
    signOut: 'Se déconnecter',
  },
} as const;

describe.each(['en', 'fr'] as const)('session actions in %s', (locale) => {
  const text = texts[locale];
  const page = `/${locale}/quizzes?page=2&q=oak tree`;
  const returnTo = `returnTo=%2F${locale}%2Fquizzes%3Fpage%3D2%26q%3Doak%20tree`;

  it('offers a guest to sign in and to create an account, and to return to the page', async () => {
    overwriteGetLocale(() => locale);

    const screen = await render(SessionActions, { user: null, returnTo: page });
    const actions = screen.getByRole('navigation', { name: text.label });

    await expect
      .element(actions.getByRole('link', { name: text.signIn, exact: true }))
      .toHaveAttribute('href', `/auth/sign-in?${returnTo}`);
    await expect
      .element(actions.getByRole('link', { name: text.signUp, exact: true }))
      .toHaveAttribute('href', `/auth/sign-up?${returnTo}`);
    await expect.element(screen.getByRole('button', { name: text.signOut })).not.toBeInTheDocument();
  });

  it('loads the sign-in as a new document, which SvelteKit never loads before the visitor chooses it', async () => {
    overwriteGetLocale(() => locale);

    const screen = await render(SessionActions, { user: null, returnTo: page });

    for (const name of [text.signIn, text.signUp]) {
      await expect.element(screen.getByRole('link', { name, exact: true })).toHaveAttribute('data-sveltekit-reload');
    }
  });

  it('shows a signed-in user their username and the sign-out, and neither sign-in action', async () => {
    overwriteGetLocale(() => locale);

    const screen = await render(SessionActions, { user: { username: 'linnaeus' }, returnTo: page });
    const actions = screen.getByRole('navigation', { name: text.label });

    await expect.element(actions.getByText('linnaeus', { exact: true })).toBeVisible();
    await expect.element(actions.getByText(`${text.signedInAs} linnaeus`)).toBeInTheDocument();
    await expect.element(actions.getByRole('button', { name: text.signOut, exact: true })).toBeVisible();
    await expect.element(screen.getByRole('link', { name: text.signIn })).not.toBeInTheDocument();
    await expect.element(screen.getByRole('link', { name: text.signUp })).not.toBeInTheDocument();
  });

  it('signs out with a form posted to the app, which carries the page to return to', async () => {
    overwriteGetLocale(() => locale);

    const screen = await render(SessionActions, { user: { username: 'linnaeus' }, returnTo: page });
    const button = screen.getByRole('button', { name: text.signOut, exact: true }).element() as HTMLButtonElement;

    expect(button.type).toBe('submit');
    expect(button.form?.method).toBe('post');
    expect(button.form?.getAttribute('action')).toBe('/auth/sign-out');
    expect(Object.fromEntries(new FormData(button.form ?? undefined))).toEqual({ returnTo: page });
  });
});

describe('session actions with the keyboard', () => {
  it('reaches both actions of a guest in reading order', async () => {
    overwriteGetLocale(() => 'en');
    const screen = await render(SessionActions, { user: null, returnTo: '/en' });

    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Sign in', exact: true })).toHaveFocus();
    await userEvent.tab();
    await expect.element(screen.getByRole('link', { name: 'Create an account', exact: true })).toHaveFocus();
  });

  it('reaches the sign-out of a signed-in user', async () => {
    overwriteGetLocale(() => 'en');
    const screen = await render(SessionActions, { user: { username: 'linnaeus' }, returnTo: '/en' });

    await userEvent.tab();
    await expect.element(screen.getByRole('button', { name: 'Sign out', exact: true })).toHaveFocus();
  });
});

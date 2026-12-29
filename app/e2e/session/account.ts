import { expect, type Page } from '@playwright/test';
import { randomBytes } from 'node:crypto';

export interface Account {
  username: string;
  password: string;
  email: string;
}

/** An account no other test uses: each test registers its own, so the tests need none to exist. */
export const newAccount = (): Account => {
  const username = `e2e-${randomBytes(6).toString('hex')}`;
  return { username, password: `Pw-${randomBytes(12).toString('base64url')}`, email: `${username}@plantaludum.test` };
};

/** The texts of the app and of the pages of Keycloak the tests act on, in each language. */
export const texts = {
  en: {
    account: 'Account',
    signIn: 'Sign in',
    signUp: 'Create an account',
    signOut: 'Sign out',
    loginHeading: 'Sign in to your account',
    registerHeading: 'Register',
    usernameOrEmail: 'Username or email',
    username: 'Username',
    password: 'Password',
    confirmPassword: 'Confirm password',
    email: 'Email',
    firstName: 'First name',
    lastName: 'Last name',
    submitLogin: 'Sign In',
    submitRegistration: 'Register',
  },
  fr: {
    account: 'Compte',
    signIn: 'Se connecter',
    signUp: 'Créer un compte',
    signOut: 'Se déconnecter',
    loginHeading: 'Connectez-vous à votre compte',
    registerHeading: "S'enregistrer",
    usernameOrEmail: "Nom d'utilisateur ou courriel",
    username: "Nom d'utilisateur",
    password: 'Mot de passe',
    confirmPassword: 'Confirmation du mot de passe',
    email: 'Courriel',
    firstName: 'Prénom',
    lastName: 'Nom',
    submitLogin: 'Connexion',
    submitRegistration: 'Enregistrement',
  },
} as const;

export type Language = keyof typeof texts;

/** The session actions of the header of a page of the app. */
export const actions = (page: Page, language: Language = 'en') =>
  page.getByRole('navigation', { name: texts[language].account });

/** Fills and sends the registration page of Keycloak, which the browser must already show. */
export const fillRegistration = async (page: Page, account: Account, language: Language = 'en'): Promise<void> => {
  const text = texts[language];
  await expect(page.getByRole('heading', { level: 1, name: text.registerHeading })).toBeVisible();
  await page.getByRole('textbox', { name: text.username, exact: true }).fill(account.username);
  await page.getByRole('textbox', { name: text.password, exact: true }).fill(account.password);
  await page.getByRole('textbox', { name: text.confirmPassword, exact: true }).fill(account.password);
  await page.getByRole('textbox', { name: text.email, exact: true }).fill(account.email);
  await page.getByRole('textbox', { name: text.firstName, exact: true }).fill('Carl');
  const lastName = page.getByRole('textbox', { name: text.lastName, exact: true });
  await lastName.fill('Linnaeus');
  // The page checks a field when the focus leaves it, and enables its button once all are checked.
  await lastName.blur();
  await page.getByRole('button', { name: text.submitRegistration, exact: true }).click();
};

/** Fills and sends the login page of Keycloak, which the browser must already show. */
export const fillLogin = async (page: Page, account: Account, language: Language = 'en'): Promise<void> => {
  const text = texts[language];
  await expect(page.getByRole('heading', { level: 1, name: text.loginHeading })).toBeVisible();
  await page.getByRole('textbox', { name: text.usernameOrEmail, exact: true }).fill(account.username);
  await page.getByRole('textbox', { name: text.password, exact: true }).fill(account.password);
  await page.getByRole('button', { name: text.submitLogin, exact: true }).click();
};

/** Registers a new account from `path`, a page of the app, and waits for the signed-in page. */
export const register = async (page: Page, path = '/en', language: Language = 'en'): Promise<Account> => {
  const account = newAccount();
  await page.goto(path);
  await actions(page, language).getByRole('link', { name: texts[language].signUp, exact: true }).click();
  await fillRegistration(page, account, language);
  await expect(actions(page, language).getByText(account.username, { exact: true })).toBeVisible();
  return account;
};

export const signOut = async (page: Page, language: Language = 'en'): Promise<void> => {
  await actions(page, language).getByRole('button', { name: texts[language].signOut, exact: true }).click();
  await expect(actions(page, language).getByRole('link', { name: texts[language].signIn, exact: true })).toBeVisible();
};

/** Whether `value` looks like a token of Keycloak: three base64url segments, the first a JSON object. */
export const TOKEN = /eyJ[\w-]+\.eyJ[\w-]+\.[\w-]+/;

export const SESSION_COOKIE = 'plantaludum_session';

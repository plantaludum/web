import { expect, test } from '@playwright/test';
import {
  actions,
  fillLogin,
  fillRegistration,
  newAccount,
  register,
  SESSION_COOKIE,
  signOut,
  texts,
  TOKEN,
} from './account.ts';

// One test per scenario of specs/web/user-session, named after it. The scenarios that need an
// access token to expire or Keycloak to fail have unit tests instead: see AGENTS.md.

const KEYCLOAK = new URL(process.env.KEYCLOAK_ISSUER_URL ?? '').origin;

test.describe('Guest by default', () => {
  test('first visit', async ({ page }) => {
    const response = await page.goto('/en');

    expect(response?.request().redirectedFrom()).toBeNull();
    expect(new URL(page.url()).pathname).toBe('/en');
    await expect(page.getByRole('heading', { level: 1, name: 'Plantaludum' })).toBeVisible();
  });
});

test.describe('Sign-in and sign-up offered on every page', () => {
  test('actions of a guest', async ({ page }) => {
    for (const language of ['en', 'fr'] as const) {
      await page.goto(`/${language}`);

      await expect(
        actions(page, language).getByRole('link', { name: texts[language].signIn, exact: true }),
      ).toBeVisible();
      await expect(
        actions(page, language).getByRole('link', { name: texts[language].signUp, exact: true }),
      ).toBeVisible();
    }
  });

  test('actions of a signed-in user', async ({ page }) => {
    await register(page);

    for (const language of ['en', 'fr'] as const) {
      await page.goto(`/${language}`);

      await expect(actions(page, language).getByRole('button', { name: texts[language].signOut })).toBeVisible();
      await expect(page.getByRole('link', { name: texts[language].signIn })).toHaveCount(0);
      await expect(page.getByRole('link', { name: texts[language].signUp })).toHaveCount(0);
    }
  });
});

test.describe('Sign-in and sign-up on the pages of the authentication server', () => {
  test('sign in from a page in French', async ({ page }) => {
    await page.goto('/fr');
    await actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1, name: texts.fr.loginHeading })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(KEYCLOAK);
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test('create an account', async ({ page }) => {
    await page.goto('/en');
    await actions(page).getByRole('link', { name: 'Create an account', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1, name: texts.en.registerHeading })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(KEYCLOAK);
    await expect(page.getByRole('textbox', { name: texts.en.confirmPassword, exact: true })).toBeVisible();
  });
});

test.describe('Return to the page after signing in', () => {
  test('successful sign-in', async ({ page }) => {
    const account = await register(page);
    await signOut(page);

    await page.goto('/fr?from=e2e');
    await actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true }).click();
    await fillLogin(page, account, 'fr');

    await expect(actions(page, 'fr').getByText(account.username, { exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/fr?from=e2e');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  });

  test('successful registration', async ({ page }) => {
    const account = newAccount();
    await page.goto('/fr?from=e2e');
    await actions(page, 'fr').getByRole('link', { name: 'Créer un compte', exact: true }).click();
    await fillRegistration(page, account, 'fr');

    await expect(actions(page, 'fr').getByText(account.username, { exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/fr?from=e2e');
  });
});

test.describe('Return limited to the pages of the app', () => {
  test('return to another site', async ({ page, baseURL }) => {
    const account = newAccount();
    await page.goto(`/auth/sign-up?returnTo=${encodeURIComponent('https://evil.example/fr')}`);
    await fillRegistration(page, account);

    await expect(actions(page).getByText(account.username, { exact: true })).toBeVisible();
    expect(new URL(page.url()).origin).toBe(baseURL);
    expect(new URL(page.url()).pathname).toBe('/en');
  });
});

test.describe('Sign-in cancelled or failed', () => {
  test('return without signing in', async ({ page }) => {
    await page.goto('/fr');
    await actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: texts.fr.loginHeading })).toBeVisible();

    await page.goBack();

    await expect(actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true })).toBeVisible();
    await expect(actions(page, 'fr').getByRole('link', { name: 'Créer un compte', exact: true })).toBeVisible();
    // A new attempt is possible.
    await actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: texts.fr.loginHeading })).toBeVisible();
  });

  test('authentication failure', async ({ page }) => {
    await page.goto('/fr?from=e2e');
    await actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1, name: texts.fr.loginHeading })).toBeVisible();
    const state = new URL(page.url()).searchParams.get('state');
    expect(state).toBeTruthy();

    // What Keycloak sends back when it does not complete a sign-in.
    const issuer = encodeURIComponent(process.env.KEYCLOAK_ISSUER_URL ?? '');
    await page.goto(`/auth/callback?error=access_denied&state=${state}&iss=${issuer}`);

    await expect(actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/fr?from=e2e');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1, name: 'Plantaludum' })).toBeVisible();
  });

  test('answer that matches no attempt', async ({ page, context }) => {
    await page.goto('/auth/callback?code=a-code-nobody-asked-for&state=a-state-nobody-made');

    await expect(actions(page).getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname).toBe('/en');
    expect((await context.cookies()).map(({ name }) => name)).not.toContain(SESSION_COOKIE);
  });
});

test.describe('Username of the signed-in user', () => {
  test('signed-in user', async ({ page }) => {
    const account = await register(page);

    for (const path of ['/en', '/fr', '/en/a-page-that-does-not-exist']) {
      await page.goto(path);
      await expect(page.getByRole('navigation').getByText(account.username, { exact: true })).toBeVisible();
    }
  });
});

test.describe('Session kept across visits', () => {
  test('browser restarted', async ({ page, context, browser }) => {
    const account = await register(page);
    // A browser keeps a cookie across a restart only when the cookie has an expiry.
    const cookie = (await context.cookies()).find(({ name }) => name === SESSION_COOKIE);
    expect(cookie?.expires).toBeGreaterThan(Date.now() / 1000 + 29 * 24 * 60 * 60);
    const kept = (await context.cookies()).filter(({ expires }) => expires !== -1);
    await context.close();

    const restarted = await browser.newContext();
    await restarted.addCookies(kept);
    const reopened = await restarted.newPage();
    await reopened.goto('/en');

    await expect(actions(reopened).getByText(account.username, { exact: true })).toBeVisible();
    expect(new URL(reopened.url()).pathname).toBe('/en');
    await reopened.reload();
    await expect(actions(reopened).getByText(account.username, { exact: true })).toBeVisible();
    await restarted.close();
  });

  test('no guest page shown first', async ({ page, context, browser }) => {
    const account = await register(page);

    // Without scripts, the page is what the server rendered first.
    const withoutScripts = await browser.newContext({ javaScriptEnabled: false });
    await withoutScripts.addCookies(await context.cookies());
    const first = await withoutScripts.newPage();
    await first.goto('/en');

    await expect(actions(first).getByText(account.username, { exact: true })).toBeVisible();
    await expect(first.getByRole('link', { name: 'Sign in' })).toHaveCount(0);
    await withoutScripts.close();
  });
});

test.describe('Tokens kept out of the browser', () => {
  test('cookie of the session', async ({ page, context }) => {
    await register(page);

    const cookie = (await context.cookies()).find(({ name }) => name === SESSION_COOKIE);
    expect(cookie).toMatchObject({ httpOnly: true, sameSite: 'Lax', path: '/', domain: 'localhost' });
    expect(await page.evaluate(() => document.cookie)).not.toContain(SESSION_COOKIE);
    expect(cookie?.value).not.toMatch(TOKEN);
    // 32 random bytes: too short to hold a token.
    expect(cookie?.value).toMatch(/^[\w-]{43}$/);
  });

  test('nothing in the page or in the storage', async ({ page, context, baseURL }) => {
    const answers: string[] = [];
    page.on('response', async (response) => {
      if (!response.url().startsWith(baseURL ?? '')) return;
      answers.push(response.url(), JSON.stringify(await response.allHeaders()));
      answers.push(await response.text().catch(() => ''));
    });
    await register(page);
    await page.goto('/fr');
    await page.waitForLoadState('networkidle');

    expect(page.url()).not.toMatch(TOKEN);
    expect(await page.content()).not.toMatch(TOKEN);
    const stored = await page.evaluate(async () => {
      const cached: string[] = [];
      for (const name of await caches.keys()) {
        const cache = await caches.open(name);
        for (const request of await cache.keys()) {
          cached.push(request.url, (await (await cache.match(request))?.text()) ?? '');
        }
      }
      return {
        local: JSON.stringify(localStorage),
        session: JSON.stringify(sessionStorage),
        cached,
        databases: (await indexedDB.databases()).map(({ name }) => name),
      };
    });
    expect(JSON.stringify(stored)).not.toMatch(TOKEN);
    expect(stored.local).toBe('{}');
    expect(stored.databases).toEqual([]);
    const ofTheApp = (await context.cookies(baseURL)).filter(({ name }) => name.startsWith('plantaludum_'));
    expect(JSON.stringify(ofTheApp)).not.toMatch(TOKEN);
    expect(answers.join('\n')).not.toMatch(TOKEN);
  });
});

test.describe('Sign-out', () => {
  test('sign-out', async ({ page, context, browser }) => {
    const account = await register(page, '/fr?from=e2e', 'fr');
    const before = await context.cookies();

    await actions(page, 'fr').getByRole('button', { name: 'Se déconnecter', exact: true }).click();

    await expect(actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true })).toBeVisible();
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe('/fr?from=e2e');
    await page.reload();
    await expect(actions(page, 'fr').getByRole('link', { name: 'Se connecter', exact: true })).toBeVisible();
    await expect(page.getByText(account.username)).toHaveCount(0);

    // A browser that kept the cookies it had before the sign-out is a guest too.
    const restarted = await browser.newContext();
    await restarted.addCookies(before.filter(({ name }) => name === SESSION_COOKIE));
    const reopened = await restarted.newPage();
    await reopened.goto('/fr');
    await expect(actions(reopened, 'fr').getByRole('link', { name: 'Se connecter', exact: true })).toBeVisible();
    await restarted.close();
  });

  test('session ended on the authentication server', async ({ page }) => {
    await register(page);
    await signOut(page);

    await actions(page).getByRole('link', { name: 'Sign in', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1, name: texts.en.loginHeading })).toBeVisible();
    await expect(page.getByRole('textbox', { name: texts.en.password, exact: true })).toBeVisible();
  });

  test('sign-out asked by another site', async ({ page, baseURL }) => {
    const account = await register(page);
    const otherSite = 'http://another-site.test/';
    await page.route(otherSite, (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: `<form method="POST" action="${baseURL}/auth/sign-out"><input name="returnTo" value="/en"><button>Go</button></form>`,
      }),
    );

    await page.goto(otherSite);
    const answer = page.waitForResponse(`${baseURL}/auth/sign-out`);
    await page.getByRole('button', { name: 'Go' }).click();
    expect((await answer).status()).toBe(403);

    await page.goto('/en');
    await expect(actions(page).getByText(account.username, { exact: true })).toBeVisible();
  });
});

test.describe('Session of the previous account ended at an account change', () => {
  test('account switch', async ({ page }) => {
    const a = await register(page);
    await signOut(page);

    const b = newAccount();
    await actions(page).getByRole('link', { name: 'Create an account', exact: true }).click();
    await fillRegistration(page, b);

    await expect(actions(page).getByText(b.username, { exact: true })).toBeVisible();
    await page.goto('/fr');
    await expect(actions(page, 'fr').getByText(b.username, { exact: true })).toBeVisible();
    await expect(page.getByText(a.username)).toHaveCount(0);
  });

  test('sign-in while a session is open', async ({ page, context, browser }) => {
    const a = await register(page);
    const sessionOfA = (await context.cookies()).filter(({ name }) => name === SESSION_COOKIE);
    // The browser keeps the session of A in the app, and has none at Keycloak: B can sign in there.
    await context.clearCookies({ name: /^(?!plantaludum_)/ });

    const b = newAccount();
    await page.goto('/auth/sign-up?returnTo=%2Fen');
    await fillRegistration(page, b);

    await expect(actions(page).getByText(b.username, { exact: true })).toBeVisible();
    await expect(page.getByText(a.username)).toHaveCount(0);

    // The cookie A had opens nothing any more.
    const withTheCookieOfA = await browser.newContext();
    await withTheCookieOfA.addCookies(sessionOfA);
    const reopened = await withTheCookieOfA.newPage();
    await reopened.goto('/en');
    await expect(actions(reopened).getByRole('link', { name: 'Sign in', exact: true })).toBeVisible();
    await withTheCookieOfA.close();
  });
});

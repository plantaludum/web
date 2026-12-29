import { expect, test, type Browser } from '@playwright/test';

/**
 * A page of a browser that never chose a language, and that prefers the given languages, in order.
 * The `locale` option of Playwright sends one language only, so the header is set on each request.
 */
const visitor = async (browser: Browser, ...languages: [string, ...string[]]) => {
  const acceptLanguage = languages
    .map((language, index) => (index === 0 ? language : `${language};q=${1 - index / 10}`))
    .join(',');
  const context = await browser.newContext({ locale: languages[0] });
  await context.route('**/*', (route) =>
    route.continue({ headers: { ...route.request().headers(), 'accept-language': acceptLanguage } }),
  );
  return context.newPage();
};

test.describe('Languages of the app', () => {
  test('home page in French', async ({ page }) => {
    await page.goto('/fr');

    await expect(page.getByRole('heading', { level: 1, name: 'Plantaludum' })).toBeVisible();
    await expect(page.getByText('Apprenez à reconnaître les plantes, un quiz après l’autre.')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Langue' })).toBeVisible();
    await expect(page.getByText('Learn to recognise plants')).toHaveCount(0);
  });

  test('home page in English', async ({ page }) => {
    await page.goto('/en');

    await expect(page.getByRole('heading', { level: 1, name: 'Plantaludum' })).toBeVisible();
    await expect(page.getByText('Learn to recognise plants, one quiz at a time.')).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Language' })).toBeVisible();
    await expect(page.getByText('Apprenez à reconnaître')).toHaveCount(0);
  });
});

test.describe('Language carried by the address', () => {
  test('address stronger than the browser', async ({ browser }) => {
    const page = await visitor(browser, 'en-US');

    await page.goto('/fr');

    await expect(page).toHaveURL('/fr');
    await expect(page.getByText('Apprenez à reconnaître les plantes, un quiz après l’autre.')).toBeVisible();
  });
});

test.describe('Visit without a language in the address', () => {
  test('browser that prefers French', async ({ browser }) => {
    const page = await visitor(browser, 'fr-FR');

    await page.goto('/');

    await expect(page).toHaveURL('/fr');
  });

  test('browser that prefers another language', async ({ browser }) => {
    const page = await visitor(browser, 'de-DE');

    await page.goto('/');

    await expect(page).toHaveURL('/en');
  });

  test('offered language further down the preferences', async ({ browser }) => {
    const page = await visitor(browser, 'de-DE', 'fr', 'en');

    await page.goto('/');

    await expect(page).toHaveURL('/fr');
  });

  test('language chosen before', async ({ browser }) => {
    const page = await visitor(browser, 'fr-FR');
    await page.goto('/fr');
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/en');

    await page.goto('/');

    await expect(page).toHaveURL('/en');
  });
});

test.describe('Switching the language', () => {
  test('switch from French to English, and back', async ({ page }) => {
    await page.goto('/fr');

    await page.getByRole('link', { name: 'English' }).click();

    await expect(page).toHaveURL('/en');
    await expect(page.getByText('Learn to recognise plants, one quiz at a time.')).toBeVisible();

    await page.getByRole('link', { name: 'Français' }).click();

    await expect(page).toHaveURL('/fr');
    await expect(page.getByText('Apprenez à reconnaître les plantes, un quiz après l’autre.')).toBeVisible();
  });

  test('control used with the keyboard, and named in the other language', async ({ page }) => {
    await page.goto('/fr');
    const control = page.getByRole('link', { name: 'English' });
    await expect(control).toHaveAttribute('lang', 'en');

    await control.focus();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL('/en');
  });
});

test.describe('Page not found', () => {
  test('unknown page in French, with a link that keeps the language', async ({ page }) => {
    const response = await page.goto('/fr/unknown-page');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeVisible();

    await page.getByRole('link', { name: 'Retour à l’accueil' }).click();

    await expect(page).toHaveURL('/fr');
    await expect(page.getByText('Apprenez à reconnaître les plantes, un quiz après l’autre.')).toBeVisible();
  });

  test('unknown page without a language', async ({ browser }) => {
    const page = await visitor(browser, 'en-US');

    const response = await page.goto('/unknown-page');

    await expect(page).toHaveURL('/en/unknown-page');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
  });
});

test.describe('Language declared by the page', () => {
  test('declared language', async ({ page }) => {
    await page.goto('/fr');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

    await page.goto('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });

  test('other versions of the page', async ({ page, baseURL }) => {
    await page.goto('/fr');

    await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveAttribute('href', `${baseURL}/fr`);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', `${baseURL}/en`);
  });
});

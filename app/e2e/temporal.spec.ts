import { expect, test, type Page } from '@playwright/test';

const year = String(new Date().getUTCFullYear());

const hasTemporal = (page: Page) =>
  page.evaluate(() => typeof (globalThis as { Temporal?: unknown }).Temporal === 'object');

/** Opens the home page and returns the addresses of the scripts it downloaded. */
const scriptsOfHomePage = async (page: Page): Promise<string[]> => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });
  await page.goto('/en');
  await expect(page.getByText(`© ${year} Plantaludum`)).toBeVisible();
  await page.waitForLoadState('networkidle');
  return scripts;
};

test('a page that uses tiempo renders in a browser without Temporal', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.addInitScript(() => {
    delete (globalThis as { Temporal?: unknown }).Temporal;
  });

  await scriptsOfHomePage(page);

  // The polyfill defines the global again, which shows that the app started after it loaded.
  await expect.poll(() => hasTemporal(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('only a browser without Temporal downloads the polyfill', async ({ browser }) => {
  const native = await (await browser.newContext()).newPage();
  await native.goto('/en');
  test.skip(!(await hasTemporal(native)), 'This browser has no Temporal of its own.');

  const withoutTemporal = await (await browser.newContext()).newPage();
  await withoutTemporal.addInitScript(() => {
    delete (globalThis as { Temporal?: unknown }).Temporal;
  });

  const nativeScripts = await scriptsOfHomePage(native);
  const polyfilledScripts = await scriptsOfHomePage(withoutTemporal);

  expect(nativeScripts.length).toBeGreaterThan(0);
  expect(polyfilledScripts.filter((script) => !nativeScripts.includes(script))).toHaveLength(1);
  expect(nativeScripts.filter((script) => !polyfilledScripts.includes(script))).toEqual([]);
});

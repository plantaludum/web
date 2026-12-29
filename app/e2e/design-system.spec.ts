import { expect, test, type Page } from '@playwright/test';

const styleOf = (page: Page, selector: string) =>
  page.locator(selector).evaluate((element) => {
    const { backgroundColor, color, fontFamily, fontSize } = getComputedStyle(element);
    return { backgroundColor, color, fontFamily, fontSize };
  });

test.describe('Light and dark theme', () => {
  test('home page in the light theme', async ({ page }) => {
    await page.goto('/en');

    expect(await styleOf(page, 'body')).toMatchObject({
      backgroundColor: 'rgb(250, 250, 250)',
      color: 'rgb(31, 31, 31)',
    });
    expect(await styleOf(page, 'main p')).toMatchObject({ color: 'rgb(85, 85, 85)' });
  });

  test('shared component in the light theme', async ({ page }) => {
    await page.goto('/en/unknown-page');

    // The class of the button exists only if Tailwind reads the built library.
    expect(await styleOf(page, 'main a')).toMatchObject({
      backgroundColor: 'rgb(66, 91, 27)',
      color: 'rgb(255, 255, 255)',
    });
  });
});

test.describe('Typefaces', () => {
  test('heading and body', async ({ page }) => {
    await page.goto('/en');

    expect((await styleOf(page, 'h1')).fontFamily).toMatch(/^"?Satoshi Variable/);
    expect((await styleOf(page, 'main p')).fontFamily).toMatch(/^"?Open Sans Variable/);
  });

  test('no request to another site', async ({ page, baseURL }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));

    await page.goto('/en');
    await page.evaluate(() => document.fonts.ready);

    expect(requests.some((url) => url.endsWith('.woff2'))).toBe(true);
    expect(requests.filter((url) => !url.startsWith('data:') && new URL(url).origin !== baseURL)).toEqual([]);
  });

  test('heading typeface missing', async ({ page }) => {
    await page.route('**/fonts/satoshi/**', (route) => route.abort());
    // A browser falls back to a typeface installed on the machine. No machine has one of this name.
    await page.route('**/*.css', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replaceAll('Satoshi', 'Absent') });
    });
    await page.goto('/en');
    expect((await styleOf(page, 'h1')).fontFamily).toMatch(/^"?Absent Variable/);
    await page.evaluate(() => document.fonts.ready);

    const sizes = await page.locator('h1').evaluate((heading: HTMLElement) => {
      const measure = () => {
        const range = document.createRange();
        range.selectNodeContents(heading);
        return { width: range.getBoundingClientRect().width, fontSize: getComputedStyle(heading).fontSize };
      };
      const shown = measure();
      heading.style.fontFamily = "'Open Sans Variable'";
      const inTextTypeface = measure();
      heading.style.fontFamily = 'monospace';
      return { shown, inTextTypeface, inAnother: measure() };
    });
    expect(sizes.shown).toEqual(sizes.inTextTypeface);
    expect(sizes.shown.fontSize).toBe('36px');
    expect(sizes.shown.width).not.toBeCloseTo(sizes.inAnother.width, 0);
  });
});

import { expect, test } from '@playwright/test';

test.describe('Content security policy', () => {
  for (const language of ['en', 'fr']) {
    test(`home page in ${language} without a violation`, async ({ page }) => {
      const problems: string[] = [];
      // Only what the policy refused: a clone without the Satoshi files logs their 404, which is
      // allowed.
      page.on('console', (message) => {
        if (message.type() === 'error' && /Content Security Policy|^Violation of/.test(message.text())) {
          problems.push(message.text());
        }
      });
      page.on('pageerror', (error) => problems.push(error.message));
      await page.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          console.error(`Violation of ${event.violatedDirective} by ${event.blockedURI}`);
        });
      });

      const response = await page.goto(`/${language}`);
      // The language switch works only once the scripts of the page ran.
      await expect(page.getByRole('navigation').first()).toBeVisible();
      await page.waitForLoadState('networkidle');

      const policy = response?.headers()['content-security-policy'] ?? '';
      expect(policy).toContain("default-src 'self'");
      expect(policy).toContain("frame-ancestors 'none'");
      expect(policy).toMatch(/script-src 'self' 'nonce-[^']+'/);
      expect(policy).toContain("form-action 'self' http://localhost:9");
      expect(response?.headers()['x-content-type-options']).toBe('nosniff');
      expect(response?.headers()['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(problems).toEqual([]);
    });
  }
});

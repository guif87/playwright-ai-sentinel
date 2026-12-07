
import { test, expect } from '@playwright/test';

test('should access the Playwright example page', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  await expect(page).toHaveTitle(/Playwright/);

  await expect(
    page.getByRole('link', { name: 'Get started' })
  ).toBeVisible();

  console.log('Page title:', await page.title());
});


import { test, expect } from '@playwright/test';

test('deve acessar a página de exemplo do Playwright', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  await expect(page).toHaveTitle(/Playwright/);

  await expect(
    page.getByRole('link', { name: 'Get started' })
  ).toBeVisible();

  console.log('Título da página:', await page.title());
});

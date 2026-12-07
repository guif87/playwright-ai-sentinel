
import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('deve extrair informações do produto da página local', async ({ page }) => {
  const productPage = pathToFileURL(
    resolve('test-data/product.html')
  ).href;

  await page.goto(productPage);

  const title = await page.getByTestId('product-title').innerText();
  const price = await page.getByTestId('product-price').innerText();
  const availability = await page
    .getByTestId('product-availability')
    .innerText();

  const product = {
    title: title.trim(),
    price: price.trim(),
    inStock: availability.trim() === 'Em estoque',
  };

  // Valida os dados extraídos
  await expect(page.getByTestId('product')).toBeVisible();
  expect(product.title).toBe('Notebook Lenovo IdeaPad 3');
  expect(product.price).toBe('R$ 3.499,00');
  expect(product.inStock).toBe(true);

  console.log('\nProduto extraído pelo Playwright:');
  console.log(JSON.stringify(product, null, 2));
});

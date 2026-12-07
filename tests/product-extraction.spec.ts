
import { test, expect } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

test('should extract product information from the local page', async ({ page }) => {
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
    inStock: availability.trim() === 'In stock',
  };

  // Validate extracted data
  await expect(page.getByTestId('product')).toBeVisible();
  expect(product.title).toBe('Lenovo IdeaPad 3 Laptop');
  expect(product.price).toBe('$3,499.00');
  expect(product.inStock).toBe(true);

  console.log('\nProduct extracted by Playwright:');
  console.log(JSON.stringify(product, null, 2));
});

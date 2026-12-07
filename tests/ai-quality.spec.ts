
import { test, expect } from '@playwright/test';

test('should identify incorrect price in AI response', async () => {
  // Ground Truth: actual value on the page
  const expectedProduct = {
    title: 'Lenovo IdeaPad 3 Laptop',
    price: '$3,799.00',
    inStock: true,
  };

  // Simulated incorrect AI response
  const aiOutput = {
    title: 'Lenovo IdeaPad 3 Laptop',
    price: '$3,499.00',
    inStock: true,
  };

  // Quality evaluation
  expect(aiOutput.title).toBe(expectedProduct.title);

  expect(aiOutput.inStock).toBe(expectedProduct.inStock);

  // Price should be identified as incorrect
  expect(aiOutput.price).not.toBe(expectedProduct.price);

  console.log('Title: PASSED');
  console.log('Availability: PASSED');
  console.log('Incorrect price identified: PASSED');
});


import { test, expect } from '@playwright/test';
import {
  evaluateProduct,
  type Product,
} from '../src/evaluation/productEvaluator.js';

const expectedProduct: Product = {
  title: 'Lenovo IdeaPad 3 Laptop',
  price: '$3,499.00',
  inStock: true,
};

test.describe('Product Evaluator - Robustness Tests', () => {

  test('should pass a completely correct response', () => {
    const actual: Product = { ...expectedProduct };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('should fail a response with an incorrect price', () => {
    const actual: Product = {
      ...expectedProduct,
      price: '$3,799.00',
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.differences.price).toBe(true);
    expect(result.errors).toHaveLength(1);
  });

  test('should fail a response with an incorrect title', () => {
    const actual: Product = {
      ...expectedProduct,
      title: 'Lenovo IdeaPad 5 Laptop',
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.differences.title).toBe(true);
    expect(result.errors).toHaveLength(1);
  });

  test('should fail a response with incorrect availability', () => {
    const actual: Product = {
      ...expectedProduct,
      inStock: false,
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.differences.inStock).toBe(true);
    expect(result.errors).toHaveLength(1);
  });

  test('should detect multiple incorrect fields', () => {
    const actual: Product = {
      title: 'Lenovo IdeaPad 5 Laptop',
      price: '$3,799.00',
      inStock: false,
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.errors).toHaveLength(3);
    expect(Object.values(result.differences).every(Boolean)).toBe(true);
  });

  test('should detect empty information', () => {
    const actual: Product = {
      title: '',
      price: '',
      inStock: false,
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.errors).toHaveLength(3);
  });

});

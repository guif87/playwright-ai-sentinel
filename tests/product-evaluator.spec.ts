
import { test, expect } from '@playwright/test';
import {
  evaluateProduct,
  type Product,
} from '../src/evaluation/productEvaluator.js';

const expectedProduct: Product = {
  title: 'Notebook Lenovo IdeaPad 3',
  price: 'R$ 3.499,00',
  inStock: true,
};

test.describe('Product Evaluator - Robustness Tests', () => {

  test('deve aprovar uma resposta totalmente correta', () => {
    const actual: Product = { ...expectedProduct };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('deve reprovar uma resposta com preço incorreto', () => {
    const actual: Product = {
      ...expectedProduct,
      price: 'R$ 3.799,00',
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.differences.price).toBe(true);
    expect(result.errors).toHaveLength(1);
  });

  test('deve reprovar uma resposta com nome incorreto', () => {
    const actual: Product = {
      ...expectedProduct,
      title: 'Notebook Lenovo IdeaPad 5',
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.differences.title).toBe(true);
    expect(result.errors).toHaveLength(1);
  });

  test('deve reprovar uma resposta com disponibilidade incorreta', () => {
    const actual: Product = {
      ...expectedProduct,
      inStock: false,
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.differences.inStock).toBe(true);
    expect(result.errors).toHaveLength(1);
  });

  test('deve detectar múltiplos campos incorretos', () => {
    const actual: Product = {
      title: 'Notebook Lenovo IdeaPad 5',
      price: 'R$ 3.799,00',
      inStock: false,
    };

    const result = evaluateProduct(actual, expectedProduct);

    expect(result.passed).toBe(false);
    expect(result.errors).toHaveLength(3);
    expect(Object.values(result.differences).every(Boolean)).toBe(true);
  });

  test('deve detectar informações vazias', () => {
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

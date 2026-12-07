
import { test, expect } from '@playwright/test';
import { evaluateProduct } from '../src/evaluation/productEvaluator.js';
import { calculateQualityMetrics } from '../src/evaluation/qualityMetrics.js';

const expectedProduct = {
  title: 'Notebook Lenovo IdeaPad 3',
  price: 'R$ 3.499,00',
  inStock: true,
};

test.describe('AI Quality Metrics', () => {
  test('deve calcular corretamente as métricas de qualidade', () => {
    const evaluations = [
      evaluateProduct(
        { ...expectedProduct },
        expectedProduct
      ),
      evaluateProduct(
        { ...expectedProduct, price: 'R$ 3.799,00' },
        expectedProduct
      ),
      evaluateProduct(
        { ...expectedProduct, title: 'Notebook Lenovo IdeaPad 5' },
        expectedProduct
      ),
    ];

    const metrics = calculateQualityMetrics(evaluations);

    expect(metrics.totalProducts).toBe(3);
    expect(metrics.passedProducts).toBe(1);
    expect(metrics.failedProducts).toBe(2);

    expect(metrics.totalFields).toBe(9);
    expect(metrics.correctFields).toBe(7);
    expect(metrics.incorrectFields).toBe(2);

    expect(metrics.accuracy).toBeCloseTo(77.78, 1);
    expect(metrics.passRate).toBeCloseTo(33.33, 1);
    expect(metrics.fieldErrorRate).toBeCloseTo(22.22, 1);
  });

  test('deve retornar zero para um conjunto vazio', () => {
    const metrics = calculateQualityMetrics([]);

    expect(metrics.totalProducts).toBe(0);
    expect(metrics.accuracy).toBe(0);
    expect(metrics.passRate).toBe(0);
    expect(metrics.fieldErrorRate).toBe(0);
  });
});

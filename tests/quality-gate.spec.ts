
import { test, expect } from '@playwright/test';

import { evaluateQualityGate } from '../src/evaluation/qualityGate.js';

import type { QualityMetrics } from '../src/evaluation/qualityMetrics.js';

const createMetrics = (
  accuracy: number,
  passRate: number,
  fieldErrorRate: number
): QualityMetrics => ({
  totalProducts: 100,
  passedProducts: 95,
  failedProducts: 5,
  totalFields: 300,
  correctFields: 285,
  incorrectFields: 15,
  accuracy,
  passRate,
  fieldErrorRate,
});

test('Deve aprovar quando todas as métricas atendem aos critérios', () => {
  const metrics = createMetrics(100, 100, 0);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('APPROVED');
  expect(result.passed).toBe(true);
  expect(result.failures).toHaveLength(0);
});

test('Deve reprovar quando a Accuracy está abaixo de 95%', () => {
  const metrics = createMetrics(90, 100, 0);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('REJECTED');
  expect(result.checks.accuracy).toBe(false);
  expect(result.failures).toContain(
    'Accuracy abaixo do mínimo de 95%'
  );
});

test('Deve reprovar quando o Pass Rate está abaixo de 95%', () => {
  const metrics = createMetrics(100, 90, 0);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('REJECTED');
  expect(result.checks.passRate).toBe(false);
  expect(result.failures).toContain(
    'Pass Rate abaixo do mínimo de 95%'
  );
});

test('Deve reprovar quando o Field Error Rate supera 5%', () => {
  const metrics = createMetrics(100, 100, 10);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('REJECTED');
  expect(result.checks.fieldErrorRate).toBe(false);
  expect(result.failures).toContain(
    'Field Error Rate acima do máximo de 5%'
  );
});

test('Deve aprovar quando as métricas estão exatamente nos limites', () => {
  const metrics = createMetrics(95, 95, 5);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('APPROVED');
  expect(result.passed).toBe(true);
  expect(result.failures).toHaveLength(0);
});

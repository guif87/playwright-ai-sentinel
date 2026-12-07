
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

test('should approve when all metrics meet the criteria', () => {
  const metrics = createMetrics(100, 100, 0);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('APPROVED');
  expect(result.passed).toBe(true);
  expect(result.failures).toHaveLength(0);
});

test('should reject when Accuracy is below 95%', () => {
  const metrics = createMetrics(90, 100, 0);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('REJECTED');
  expect(result.checks.accuracy).toBe(false);
  expect(result.failures).toContain(
    'Accuracy below minimum of 95%'
  );
});

test('should reject when Pass Rate is below 95%', () => {
  const metrics = createMetrics(100, 90, 0);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('REJECTED');
  expect(result.checks.passRate).toBe(false);
  expect(result.failures).toContain(
    'Pass Rate below minimum of 95%'
  );
});

test('should reject when Field Error Rate exceeds 5%', () => {
  const metrics = createMetrics(100, 100, 10);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('REJECTED');
  expect(result.checks.fieldErrorRate).toBe(false);
  expect(result.failures).toContain(
    'Field Error Rate above maximum of 5%'
  );
});

test('should approve when metrics are exactly at the thresholds', () => {
  const metrics = createMetrics(95, 95, 5);

  const result = evaluateQualityGate(metrics);

  expect(result.status).toBe('APPROVED');
  expect(result.passed).toBe(true);
  expect(result.failures).toHaveLength(0);
});

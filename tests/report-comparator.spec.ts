
import { test, expect } from '@playwright/test';

import {
  compareReports,
} from '../src/evaluation/reportComparator.js';

import type { HistoricalReport } from '../src/evaluation/reportHistory.js';

const createReport = (
  generatedAt: string,
  accuracy: number,
  passRate: number,
  fieldErrorRate: number,
  totalTokens: number
): HistoricalReport => ({
  generatedAt,
  model: 'gemini-3.6-flash',
  metrics: {
    totalProducts: 10,
    passedProducts: 8,
    failedProducts: 2,
    accuracy,
    passRate,
    fieldErrorRate,
  },
  tokenUsage: {
    inputTokens: 100,
    outputTokens: 50,
    totalTokens,
  },
});

test('should identify improvements across executions', () => {
  const history = [
    createReport('2026-12-07T10:00:00.000Z', 90, 80, 10, 500),
    createReport('2026-12-07T11:00:00.000Z', 100, 100, 0, 600),
  ];

  const comparison = compareReports(history);

  expect(comparison).not.toBeNull();

  expect(comparison?.comparisons[0].status).toBe('improvement');
  expect(comparison?.comparisons[1].status).toBe('improvement');
  expect(comparison?.comparisons[2].status).toBe('improvement');

  expect(comparison?.tokenUsage.trend).toBe('higher_consumption');
  expect(comparison?.tokenUsage.difference).toBe(100);
});

test('should identify regressions across executions', () => {
  const history = [
    createReport('2026-12-07T10:00:00.000Z', 100, 100, 0, 500),
    createReport('2026-12-07T11:00:00.000Z', 80, 70, 20, 450),
  ];

  const comparison = compareReports(history);

  expect(comparison).not.toBeNull();

  expect(comparison?.comparisons[0].status).toBe('regression');
  expect(comparison?.comparisons[1].status).toBe('regression');
  expect(comparison?.comparisons[2].status).toBe('regression');

  expect(comparison?.tokenUsage.trend).toBe('lower_consumption');
  expect(comparison?.tokenUsage.difference).toBe(-50);
});

test('should identify stability across executions', () => {
  const history = [
    createReport('2026-12-07T10:00:00.000Z', 100, 100, 0, 500),
    createReport('2026-12-07T11:00:00.000Z', 100, 100, 0, 500),
  ];

  const comparison = compareReports(history);

  expect(comparison).not.toBeNull();

  for (const metric of comparison!.comparisons) {
    expect(metric.status).toBe('stable');
  }

  expect(comparison?.tokenUsage.trend).toBe('stable');
});

test('should identify mixed results across metrics', () => {
  const history = [
    createReport('2026-12-07T10:00:00.000Z', 90, 100, 5, 500),
    createReport('2026-12-07T11:00:00.000Z', 100, 90, 5, 500),
  ];

  const comparison = compareReports(history);

  expect(comparison).not.toBeNull();

  expect(comparison?.comparisons[0].status).toBe('improvement');
  expect(comparison?.comparisons[1].status).toBe('regression');
  expect(comparison?.comparisons[2].status).toBe('stable');
});

test('should not compare when only one execution exists', () => {
  const history = [
    createReport('2026-12-07T10:00:00.000Z', 100, 100, 0, 500),
  ];

  const comparison = compareReports(history);

  expect(comparison).toBeNull();
});

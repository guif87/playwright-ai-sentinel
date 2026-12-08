
import { test, expect } from '@playwright/test';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getReportHistory } from '../src/evaluation/reportHistory.js';

async function createTestReportsDirectory() {
  const directory = await mkdtemp(
    join(tmpdir(), 'playwright-ai-sentinel-')
  );

  const reports = [
    {
      generatedAt: '2026-01-01T10:00:00.000Z',
      model: 'gemini-test-model',
      metrics: {
        totalProducts: 1,
        passedProducts: 1,
        failedProducts: 0,
        accuracy: 100,
        passRate: 100,
        fieldErrorRate: 0,
      },
      tokenUsage: {
        totalTokens: 100,
      },
    },
    {
      generatedAt: '2026-01-02T10:00:00.000Z',
      model: 'gemini-test-model',
      metrics: {
        totalProducts: 1,
        passedProducts: 0,
        failedProducts: 1,
        accuracy: 80,
        passRate: 80,
        fieldErrorRate: 20,
      },
      tokenUsage: {
        totalTokens: 150,
      },
    },
  ];

  for (const [index, report] of reports.entries()) {
    await writeFile(
      join(directory, `execution-${index + 1}.json`),
      JSON.stringify(report, null, 2)
    );
  }

  return directory;
}

test('should load execution history', async () => {
  const directory = await createTestReportsDirectory();

  try {
    const history = await getReportHistory(directory);

    expect(history).toHaveLength(2);
    expect(history[0].model).toBe('gemini-test-model');
    expect(history[1].metrics.accuracy).toBe(80);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test('should sort executions from oldest to latest', async () => {
  const directory = await createTestReportsDirectory();

  try {
    const history = await getReportHistory(directory);

    const timestamps = history.map(
      (report) => new Date(report.generatedAt).getTime()
    );

    expect(timestamps).toEqual(
      [...timestamps].sort((a, b) => a - b)
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
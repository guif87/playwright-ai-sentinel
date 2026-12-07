
import { test, expect } from '@playwright/test';
import { getReportHistory } from '../src/evaluation/reportHistory.js';

test('should load execution history', async () => {
  const history = await getReportHistory();

  console.log('\n========== REPORT HISTORY ==========');
  console.log(`Executions found: ${history.length}`);

  history.forEach((report, index) => {
    console.log(`\nExecution ${index + 1}`);
    console.log(`Date: ${report.generatedAt}`);
    console.log(`Model: ${report.model}`);
    console.log(`Accuracy: ${report.metrics.accuracy}%`);
    console.log(`Pass Rate: ${report.metrics.passRate}%`);
    console.log(`Tokens: ${report.tokenUsage.totalTokens}`);
  });

  console.log('\n====================================');

  expect(history.length).toBeGreaterThan(0);
});

test('should sort executions from oldest to latest', async () => {
  const history = await getReportHistory();

  const timestamps = history.map(
    (report) => new Date(report.generatedAt).getTime()
  );

  expect(timestamps).toEqual(
    [...timestamps].sort((a, b) => a - b)
  );
});

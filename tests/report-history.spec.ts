
import { test, expect } from '@playwright/test';
import { getReportHistory } from '../src/evaluation/reportHistory.js';

test('Deve carregar o histórico de execuções', async () => {
  const history = await getReportHistory();

  console.log('\n========== REPORT HISTORY ==========');
  console.log(`Execuções encontradas: ${history.length}`);

  history.forEach((report, index) => {
    console.log(`\nExecução ${index + 1}`);
    console.log(`Data: ${report.generatedAt}`);
    console.log(`Modelo: ${report.model}`);
    console.log(`Accuracy: ${report.metrics.accuracy}%`);
    console.log(`Pass Rate: ${report.metrics.passRate}%`);
    console.log(`Tokens: ${report.tokenUsage.totalTokens}`);
  });

  console.log('\n====================================');

  expect(history.length).toBeGreaterThan(0);
});

test('Deve organizar as execuções da mais antiga para a mais recente', async () => {
  const history = await getReportHistory();

  const timestamps = history.map(
    (report) => new Date(report.generatedAt).getTime()
  );

  expect(timestamps).toEqual(
    [...timestamps].sort((a, b) => a - b)
  );
});

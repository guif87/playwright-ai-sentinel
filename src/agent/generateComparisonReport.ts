
import { getReportHistory } from '../evaluation/reportHistory.js';
import { compareReports } from '../evaluation/reportComparator.js';

async function generateComparisonReport(): Promise<void> {
  console.log('\n========== AI QUALITY COMPARISON ==========');

  const history = await getReportHistory();

  console.log(`\nExecutions found: ${history.length}`);

  const comparison = compareReports(history);

  if (!comparison) {
    console.log(
      '\nInsufficient history. At least two executions are required.'
    );
    return;
  }

  console.log('\nPrevious execution:');
  console.log(comparison.previousExecution);

  console.log('\nLatest execution:');
  console.log(comparison.currentExecution);

  console.log('\nMETRICS COMPARISON');

  console.log(
    '\nMetric'.padEnd(22) +
    'Previous'.padStart(12) +
    'Current'.padStart(12) +
    'Status'.padStart(18)
  );

  for (const item of comparison.comparisons) {
    const previous = `${item.previousValue}%`;
    const current = `${item.currentValue}%`;

    console.log(
      item.metric.padEnd(22) +
      previous.padStart(12) +
      current.padStart(12) +
      item.status.toUpperCase().padStart(18)
    );
  }

  const tokens = comparison.tokenUsage;

  console.log('\nTOKEN USAGE');
  console.log(`Previous: ${tokens.previousValue}`);
  console.log(`Current: ${tokens.currentValue}`);
  console.log(`Change: ${tokens.difference > 0 ? '+' : ''}${tokens.difference}`);
  console.log(`Trend: ${tokens.trend.toUpperCase()}`);

  const statuses = comparison.comparisons.map(
    (item) => item.status
  );

  const hasImprovement = statuses.includes('improvement');
  const hasRegression = statuses.includes('regression');

  console.log('\nQUALITY SUMMARY');

  if (hasImprovement && hasRegression) {
    console.log('Mixed result: there are both improvements and regressions.');
  } else if (hasImprovement) {
    console.log('Improvement identified in quality metrics.');
  } else if (hasRegression) {
    console.log('Regression identified in quality metrics.');
  } else {
    console.log('Quality is stable across executions.');
  }

  console.log('\n==========================================');
}

generateComparisonReport().catch((error: unknown) => {
  console.error('\nError generating comparison report:', error);
  process.exitCode = 1;
});

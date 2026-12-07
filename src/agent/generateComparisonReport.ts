
import { getReportHistory } from '../evaluation/reportHistory.js';
import { compareReports } from '../evaluation/reportComparator.js';

async function generateComparisonReport(): Promise<void> {
  console.log('\n========== AI QUALITY COMPARISON ==========');

  const history = await getReportHistory();

  console.log(`\nExecuções encontradas: ${history.length}`);

  const comparison = compareReports(history);

  if (!comparison) {
    console.log(
      '\nHistórico insuficiente. São necessárias pelo menos duas execuções.'
    );
    return;
  }

  console.log('\nExecução anterior:');
  console.log(comparison.previousExecution);

  console.log('\nExecução mais recente:');
  console.log(comparison.currentExecution);

  console.log('\nCOMPARAÇÃO DAS MÉTRICAS');

  console.log(
    '\nMétrica'.padEnd(22) +
    'Anterior'.padStart(12) +
    'Atual'.padStart(12) +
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

  console.log('\nCONSUMO DE TOKENS');
  console.log(`Anterior: ${tokens.previousValue}`);
  console.log(`Atual: ${tokens.currentValue}`);
  console.log(`Variação: ${tokens.difference > 0 ? '+' : ''}${tokens.difference}`);
  console.log(`Tendência: ${tokens.trend.toUpperCase()}`);

  const statuses = comparison.comparisons.map(
    (item) => item.status
  );

  const hasImprovement = statuses.includes('improvement');
  const hasRegression = statuses.includes('regression');

  console.log('\nRESUMO DA QUALIDADE');

  if (hasImprovement && hasRegression) {
    console.log('Resultado misto: existem melhorias e regressões.');
  } else if (hasImprovement) {
    console.log('Melhoria identificada nas métricas de qualidade.');
  } else if (hasRegression) {
    console.log('Regressão identificada nas métricas de qualidade.');
  } else {
    console.log('Qualidade estável entre as execuções.');
  }

  console.log('\n==========================================');
}

generateComparisonReport().catch((error: unknown) => {
  console.error('\nErro ao gerar relatório comparativo:', error);
  process.exitCode = 1;
});


import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { getReportHistory } from '../evaluation/reportHistory.js';
import { compareReports } from '../evaluation/reportComparator.js';

export async function generateDashboardData(): Promise<void> {
  console.log('\nPreparando dados do dashboard...');

  const history = await getReportHistory();
  const comparison = compareReports(history);

  const dashboardData = {
    generatedAt: new Date().toISOString(),
    totalExecutions: history.length,
    history,
    comparison,
  };

  const dashboardDirectory = resolve('dashboard');

  await mkdir(dashboardDirectory, { recursive: true });

  await writeFile(
    resolve(dashboardDirectory, 'data.json'),
    JSON.stringify(dashboardData, null, 2),
    'utf-8'
  );

  console.log('\nDados do dashboard gerados com sucesso!');
  console.log(`Execuções encontradas: ${history.length}`);
  console.log('Arquivo: dashboard/data.json');
}


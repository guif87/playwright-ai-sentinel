
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { getReportHistory } from '../evaluation/reportHistory.js';
import { compareReports } from '../evaluation/reportComparator.js';

export async function generateDashboardData(): Promise<void> {
  console.log('\nPreparing dashboard data...');

  // Load independent execution histories
  const localHistory = await getReportHistory(
    resolve('reports')
  );

  const externalHistory = await getReportHistory(
    resolve('reports', 'external-store')
  );

  // Compare executions within each environment
  const localComparison = compareReports(localHistory);
  const externalComparison = compareReports(externalHistory);

  const dashboardData = {
    generatedAt: new Date().toISOString(),

    // Backward compatibility with the existing dashboard
    totalExecutions: localHistory.length,
    history: localHistory,
    comparison: localComparison,

    // Independent environment data
    environments: {
      local: {
        totalExecutions: localHistory.length,
        history: localHistory,
        latest: localHistory.at(-1) ?? null,
        comparison: localComparison,
      },

      external: {
        totalExecutions: externalHistory.length,
        history: externalHistory,
        latest: externalHistory.at(-1) ?? null,
        comparison: externalComparison,
      },
    },
  };

  const dashboardDirectory = resolve('dashboard');

  await mkdir(dashboardDirectory, { recursive: true });

  await writeFile(
    resolve(dashboardDirectory, 'data.json'),
    JSON.stringify(dashboardData, null, 2),
    'utf-8'
  );

  console.log('\nDashboard data generated successfully!');
  console.log(`Local executions: ${localHistory.length}`);
  console.log(`External executions: ${externalHistory.length}`);
  console.log('File: dashboard/data.json');
}

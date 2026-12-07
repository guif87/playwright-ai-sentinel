
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export type HistoricalReport = {
  generatedAt: string;
  model: string;
  metrics: {
    totalProducts: number;
    passedProducts: number;
    failedProducts: number;
    accuracy: number;
    passRate: number;
    fieldErrorRate: number;
  };
  qualityGate?: {
    status: 'APPROVED' | 'REJECTED';
    passed: boolean;
    checks: {
      accuracy: boolean;
      passRate: boolean;
      fieldErrorRate: boolean;
    };
    failures: string[];
  };
  tokenUsage: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
};

export async function getReportHistory(
  reportsDirectory: string = resolve('reports')
): Promise<HistoricalReport[]> {
  let files: string[];

  try {
    files = await readdir(reportsDirectory);
  } catch (error) {
    if (
      error instanceof Error &&
      'code' in error &&
      error.code === 'ENOENT'
    ) {
      return [];
    }

    throw error;
  }

  const historyFiles = files.filter(
    (file) =>
      file.startsWith('execution-') &&
      file.endsWith('.json')
  );

  const reports = await Promise.all(
    historyFiles.map(async (file) => {
      const content = await readFile(
        resolve(reportsDirectory, file),
        'utf-8'
      );

      return JSON.parse(content) as HistoricalReport;
    })
  );

  return reports.sort(
    (a, b) =>
      new Date(a.generatedAt).getTime() -
      new Date(b.generatedAt).getTime()
  );
}

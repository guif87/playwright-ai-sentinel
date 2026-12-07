
import type { HistoricalReport } from './reportHistory.js';

export type MetricStatus =
  | 'improvement'
  | 'regression'
  | 'stable';

export type TokenTrend =
  | 'lower_consumption'
  | 'higher_consumption'
  | 'stable';

export type MetricComparison = {
  metric: string;
  previousValue: number;
  currentValue: number;
  difference: number;
  status: MetricStatus;
};

export type TokenComparison = {
  previousValue: number;
  currentValue: number;
  difference: number;
  trend: TokenTrend;
};

export type ReportComparison = {
  previousExecution: string;
  currentExecution: string;
  comparisons: MetricComparison[];
  tokenUsage: TokenComparison;
};

function classifyMetric(
  difference: number,
  lowerIsBetter = false
): MetricStatus {
  if (difference === 0) {
    return 'stable';
  }

  if (lowerIsBetter) {
    return difference < 0 ? 'improvement' : 'regression';
  }

  return difference > 0 ? 'improvement' : 'regression';
}

export function compareReports(
  history: HistoricalReport[]
): ReportComparison | null {
  if (history.length < 2) {
    return null;
  }

  const previous = history[history.length - 2];
  const current = history[history.length - 1];

  const accuracyDifference =
    current.metrics.accuracy - previous.metrics.accuracy;

  const passRateDifference =
    current.metrics.passRate - previous.metrics.passRate;

  const fieldErrorRateDifference =
    current.metrics.fieldErrorRate - previous.metrics.fieldErrorRate;

  const previousTokens = previous.tokenUsage.totalTokens ?? 0;
  const currentTokens = current.tokenUsage.totalTokens ?? 0;
  const tokenDifference = currentTokens - previousTokens;

  const comparisons: MetricComparison[] = [
    {
      metric: 'Accuracy',
      previousValue: previous.metrics.accuracy,
      currentValue: current.metrics.accuracy,
      difference: accuracyDifference,
      status: classifyMetric(accuracyDifference),
    },
    {
      metric: 'Pass Rate',
      previousValue: previous.metrics.passRate,
      currentValue: current.metrics.passRate,
      difference: passRateDifference,
      status: classifyMetric(passRateDifference),
    },
    {
      metric: 'Field Error Rate',
      previousValue: previous.metrics.fieldErrorRate,
      currentValue: current.metrics.fieldErrorRate,
      difference: fieldErrorRateDifference,
      status: classifyMetric(fieldErrorRateDifference, true),
    },
  ];

  let tokenTrend: TokenTrend = 'stable';

  if (tokenDifference < 0) {
    tokenTrend = 'lower_consumption';
  } else if (tokenDifference > 0) {
    tokenTrend = 'higher_consumption';
  }

  return {
    previousExecution: previous.generatedAt,
    currentExecution: current.generatedAt,
    comparisons,
    tokenUsage: {
      previousValue: previousTokens,
      currentValue: currentTokens,
      difference: tokenDifference,
      trend: tokenTrend,
    },
  };
}

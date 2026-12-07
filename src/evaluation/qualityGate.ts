
import type { QualityMetrics } from './qualityMetrics.js';

export type QualityGateStatus = 'APPROVED' | 'REJECTED';

export type QualityGateResult = {
  status: QualityGateStatus;
  passed: boolean;
  checks: {
    accuracy: boolean;
    passRate: boolean;
    fieldErrorRate: boolean;
  };
  failures: string[];
};

const QUALITY_THRESHOLDS = {
  accuracy: 95,
  passRate: 95,
  fieldErrorRate: 5,
};

export function evaluateQualityGate(
  metrics: QualityMetrics
): QualityGateResult {
  const checks = {
    accuracy: metrics.accuracy >= QUALITY_THRESHOLDS.accuracy,
    passRate: metrics.passRate >= QUALITY_THRESHOLDS.passRate,
    fieldErrorRate:
      metrics.fieldErrorRate <= QUALITY_THRESHOLDS.fieldErrorRate,
  };

  const failures: string[] = [];

  if (!checks.accuracy) {
    failures.push(
      `Accuracy abaixo do mínimo de ${QUALITY_THRESHOLDS.accuracy}%`
    );
  }

  if (!checks.passRate) {
    failures.push(
      `Pass Rate abaixo do mínimo de ${QUALITY_THRESHOLDS.passRate}%`
    );
  }

  if (!checks.fieldErrorRate) {
    failures.push(
      `Field Error Rate acima do máximo de ${QUALITY_THRESHOLDS.fieldErrorRate}%`
    );
  }

  const passed = failures.length === 0;

  return {
    status: passed ? 'APPROVED' : 'REJECTED',
    passed,
    checks,
    failures,
  };
}

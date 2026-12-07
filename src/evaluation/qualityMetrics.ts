
import type { ProductEvaluation } from './productEvaluator.js';

export type QualityMetrics = {
  totalProducts: number;
  passedProducts: number;
  failedProducts: number;
  totalFields: number;
  correctFields: number;
  incorrectFields: number;
  accuracy: number;
  passRate: number;
  fieldErrorRate: number;
};

export function calculateQualityMetrics(
  evaluations: ProductEvaluation[]
): QualityMetrics {
  const totalProducts = evaluations.length;

  const passedProducts = evaluations.filter(
    (evaluation) => evaluation.passed
  ).length;

  const failedProducts = totalProducts - passedProducts;

  const totalFields = evaluations.reduce(
    (total, evaluation) =>
      total + Object.keys(evaluation.differences).length,
    0
  );

  const incorrectFields = evaluations.reduce(
    (total, evaluation) =>
      total + Object.values(evaluation.differences)
        .filter(Boolean).length,
    0
  );

  const correctFields = totalFields - incorrectFields;

  const accuracy = totalFields > 0
    ? (correctFields / totalFields) * 100
    : 0;

  const passRate = totalProducts > 0
    ? (passedProducts / totalProducts) * 100
    : 0;

  const fieldErrorRate = totalFields > 0
    ? (incorrectFields / totalFields) * 100
    : 0;

  return {
    totalProducts,
    passedProducts,
    failedProducts,
    totalFields,
    correctFields,
    incorrectFields,
    accuracy,
    passRate,
    fieldErrorRate,
  };
}

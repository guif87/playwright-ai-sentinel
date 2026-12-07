
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { evaluateProduct, type Product } from '../src/evaluation/productEvaluator.js';

type Scenario = {
  id: string;
  description: string;
  input: Product;
  expected: Product;
};

type GoldenDataset = {
  datasetName: string;
  version: string;
  scenarios: Scenario[];
};

const datasetPath = resolve('test-data/golden-dataset.json');

const dataset = JSON.parse(
  readFileSync(datasetPath, 'utf-8')
) as GoldenDataset;

for (const scenario of dataset.scenarios) {
  test(`${scenario.id} - ${scenario.description}`, async () => {
    const evaluation = evaluateProduct(
      scenario.input,
      scenario.expected
    );

    console.log(`\n${scenario.id}:`);
    console.log(`Evaluation passed: ${evaluation.passed}`);
    console.log('Differences:', evaluation.differences);

    if (evaluation.errors.length > 0) {
      console.log('Identified errors:', evaluation.errors);
    }

    // TC001 must pass.
    // The other scenarios simulate known mismatches.
    const shouldPass = scenario.id === 'TC001';

    expect(evaluation.passed).toBe(shouldPass);
  });
}

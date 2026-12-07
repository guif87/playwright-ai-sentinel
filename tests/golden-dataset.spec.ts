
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
    console.log(`Avaliação aprovada: ${evaluation.passed}`);
    console.log(`Diferenças:`, evaluation.differences);

    if (evaluation.errors.length > 0) {
      console.log('Erros identificados:', evaluation.errors);
    }

    // TC001 deve estar correto.
    // Os demais cenários simulam divergências conhecidas.
    const shouldPass = scenario.id === 'TC001';

    expect(evaluation.passed).toBe(shouldPass);
  });
}

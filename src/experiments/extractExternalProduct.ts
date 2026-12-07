
import 'dotenv/config';

import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { google } from '@ai-sdk/google';
import { generateText, Output } from 'ai';
import { z } from 'zod';

import { evaluateProduct } from '../evaluation/productEvaluator.js';
import { calculateQualityMetrics } from '../evaluation/qualityMetrics.js';
import { evaluateQualityGate } from '../evaluation/qualityGate.js';
import { generateDashboardData } from '../agent/generateDashboardData.js';

const productSchema = z.object({
  title: z.string(),
  price: z.string(),
  inStock: z.boolean(),
  sku: z.string(),
  color: z.string(),
  confidenceScore: z.number().min(0).max(1),
});

const PRODUCT_URL =
  'https://testingurl.dev/scraping/ecommerce/product/1';

async function extractExternalProduct(): Promise<void> {
  console.log('Starting external product extraction...');

  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();

    await page.goto(PRODUCT_URL, {
      waitUntil: 'domcontentloaded',
      timeout: 60000,
    });

    console.log('External product page loaded successfully.');

    const pageContent = await page.locator('body').innerText();

    console.log('\nContent extracted by Playwright:');
    console.log(pageContent);

    console.log('\nSending external page content to Gemini...');

    const result = await generateText({
      model: google('gemini-3.6-flash'),

      output: Output.object({
        schema: productSchema,
      }),

      prompt: `
        Extract the product information from the content below.

        Return:
        - title: product name
        - price: displayed product price
        - inStock: true if the product is available, otherwise false
        - sku: product SKU
        - color: product color
        - confidenceScore: extraction confidence between 0 and 1

        Do not invent information.
        Use only the provided content.
        If a field is missing, return an empty string for text fields.
        Do not interpret related products as the main product.

        Page content:
        ${pageContent}
      `,

      abortSignal: AbortSignal.timeout(90000),
    });

    const extractedProduct = result.output;

    console.log('\nProduct identified by Gemini:');
    console.log(JSON.stringify(extractedProduct, null, 2));

    // Ground Truth
    const expectedProduct = {
      title: 'Vertex Air Laptop 107',
      price: '$86.00',
      inStock: true,
    };

    const expectedAdditionalFields = {
      sku: 'TU-1-SIL',
      color: 'Silver',
    };

    // Evaluate the core product fields
    const evaluation = evaluateProduct(
      {
        title: extractedProduct.title,
        price: extractedProduct.price,
        inStock: extractedProduct.inStock,
      },
      expectedProduct
    );

    // Evaluate additional product fields
    const additionalFieldErrors: string[] = [];

    if (extractedProduct.sku !== expectedAdditionalFields.sku) {
      additionalFieldErrors.push(
        `SKU mismatch: expected "${expectedAdditionalFields.sku}", received "${extractedProduct.sku}"`
      );
    }

    if (extractedProduct.color !== expectedAdditionalFields.color) {
      additionalFieldErrors.push(
        `Color mismatch: expected "${expectedAdditionalFields.color}", received "${extractedProduct.color}"`
      );
    }

    const additionalFieldsPassed = additionalFieldErrors.length === 0;

    // Calculate core quality metrics
    const metrics = calculateQualityMetrics([evaluation]);

    // Evaluate Quality Gate using the existing core metrics
    const qualityGate = evaluateQualityGate(metrics);

    // Build report
    const generatedAt = new Date().toISOString();

    const report = {
      generatedAt,
      source: PRODUCT_URL,
      model: 'gemini-3.6-flash',
      product: extractedProduct,
      evaluation,
      additionalFields: {
        expected: expectedAdditionalFields,
        passed: additionalFieldsPassed,
        errors: additionalFieldErrors,
      },
      metrics,
      qualityGate,
      tokenUsage: result.usage,
    };

    // Store external reports separately from local fixture reports
    const reportDirectory = resolve('reports', 'external-store');

    await mkdir(reportDirectory, { recursive: true });

    const timestampForFile = generatedAt.replace(/[:.]/g, '-');
    const reportFileName = `execution-${timestampForFile}.json`;

    await writeFile(
      resolve(reportDirectory, reportFileName),
      JSON.stringify(report, null, 2),
      'utf-8'
    );

    await writeFile(
      resolve(reportDirectory, 'latest-report.json'),
      JSON.stringify(report, null, 2),
      'utf-8'
    );

    // Refresh dashboard data with local and external executions
    await generateDashboardData();

    console.log('\nExternal reports saved successfully:');
    console.log(`- History: reports/external-store/${reportFileName}`);
    console.log('- Latest: reports/external-store/latest-report.json');

    // Terminal report
    console.log('\n========== EXTERNAL AI QUALITY REPORT ==========');

    console.log('\nCore product evaluation:');
    console.log(`Status: ${evaluation.passed ? 'PASSED' : 'FAILED'}`);
    console.log('Differences:', evaluation.differences);

    console.log('\nAdditional field evaluation:');
    console.log(`Status: ${additionalFieldsPassed ? 'PASSED' : 'FAILED'}`);

    additionalFieldErrors.forEach((error) => {
      console.log(`- ${error}`);
    });

    console.log('\nQuality metrics:');
    console.log(`Accuracy: ${metrics.accuracy.toFixed(2)}%`);
    console.log(`Pass Rate: ${metrics.passRate.toFixed(2)}%`);
    console.log(`Field Error Rate: ${metrics.fieldErrorRate.toFixed(2)}%`);

    console.log('\nToken usage:');
    console.log(result.usage);

    console.log('\n========== QUALITY GATE ==========');
    console.log(`Status: ${qualityGate.status}`);

    console.log('Checks:');
    console.log(JSON.stringify(qualityGate.checks, null, 2));

    console.log('Failures:');
    console.log(JSON.stringify(qualityGate.failures, null, 2));

    console.log('==================================');

    if (!qualityGate.passed || !additionalFieldsPassed) {
      throw new Error('EXTERNAL PRODUCT QUALITY CHECK FAILED.');
    }

    console.log('\nExternal product extraction completed successfully!');
  } finally {
    await browser.close();
  }
}

extractExternalProduct().catch((error: unknown) => {
  console.error('\nProcess error:', error);
  process.exitCode = 1;
});

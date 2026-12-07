
import 'dotenv/config';

import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';

import { google } from '@ai-sdk/google';
import { generateText, Output } from 'ai';
import { z } from 'zod';

import { evaluateProduct } from '../evaluation/productEvaluator.js';
import { calculateQualityMetrics } from '../evaluation/qualityMetrics.js';
import { generateDashboardData } from './generateDashboardData.js';
import { evaluateQualityGate } from '../evaluation/qualityGate.js';

const productSchema = z.object({
  title: z.string(),
  price: z.string(),
  inStock: z.boolean(),
  confidenceScore: z.number().min(0).max(1),
});

async function extractProductFromPage(): Promise<void> {
  console.log('Starting Playwright + Gemini...');

  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();

    const productPage = pathToFileURL(
      resolve('test-data/product.html')
    ).href;

    await page.goto(productPage);

    console.log('Page loaded successfully.');

    const pageContent = await page.locator('main').innerText();

    console.log('\nContent extracted by Playwright:');
    console.log(pageContent);

    console.log('\nSending content to Gemini...');

    const result = await generateText({
      model: google('gemini-3.6-flash'),

      output: Output.object({
        schema: productSchema,
      }),

      prompt: `
        Extract the product information below.

        Return:
        - title: product name
        - price: displayed price
        - inStock: availability as a boolean
        - confidenceScore: extraction confidence between 0 and 1

        Do not invent information.
        Use only the provided content.

        Page content:
        ${pageContent}
      `,

      abortSignal: AbortSignal.timeout(90000),
    });

    console.log('\nProduct identified by Gemini:');
    console.log(JSON.stringify(result.output, null, 2));

    // Ground Truth
    const expectedProduct = {
      title: 'Lenovo IdeaPad 3 Laptop',
      price: '$3,499.00',
      inStock: true,
    };

    // Evaluate Gemini response
    const evaluation = evaluateProduct(
      {
        title: result.output.title,
        price: result.output.price,
        inStock: result.output.inStock,
      },
      expectedProduct
    );

    // Calculate metrics
    const metrics = calculateQualityMetrics([evaluation]);

    // Evaluate Quality Gate
    const qualityGate = evaluateQualityGate(metrics);
    
    // Build report
    const generatedAt = new Date().toISOString();

    const report = {
      generatedAt,
      model: 'gemini-3.6-flash',
      product: result.output,
      evaluation,
      metrics,
      qualityGate,
      tokenUsage: result.usage,
    };

    // Prepare a unique filename for each execution
    const timestampForFile = generatedAt.replace(/[:.]/g, '-');

    const reportFileName = `execution-${timestampForFile}.json`;

    // Ensure the reports directory exists
    await mkdir(resolve('reports'), { recursive: true });

    // Save execution history
    await writeFile(
      resolve('reports', reportFileName),
      JSON.stringify(report, null, 2),
      'utf-8'
    );

    // Update the latest report
    await writeFile(
      resolve('reports', 'ai-quality-report.json'),
      JSON.stringify(report, null, 2),
      'utf-8'
    );

    console.log('\nReports saved successfully:');
    console.log(`- History: reports/${reportFileName}`);
    console.log('- Latest execution: reports/ai-quality-report.json');

    // Update dashboard data
    await generateDashboardData();

    console.log('- Dashboard updated: dashboard/data.json');

    // Terminal report
    console.log('\n========== AI QUALITY REPORT ==========');

    console.log('\nProduct evaluation:');
    console.log(`Status: ${evaluation.passed ? 'PASSED' : 'FAILED'}`);
    console.log('Differences:', evaluation.differences);

    if (evaluation.errors.length > 0) {
      console.log('\nIdentified errors:');
      evaluation.errors.forEach((error) => console.log(`- ${error}`));
    }

    console.log('\nQuality metrics:');
    console.log(`Evaluated products: ${metrics.totalProducts}`);
    console.log(`Passed products: ${metrics.passedProducts}`);
    console.log(`Failed products: ${metrics.failedProducts}`);
    console.log(`Correct fields: ${metrics.correctFields}`);
    console.log(`Incorrect fields: ${metrics.incorrectFields}`);
    console.log(`Accuracy: ${metrics.accuracy.toFixed(2)}%`);
    console.log(`Pass Rate: ${metrics.passRate.toFixed(2)}%`);
    console.log(`Field Error Rate: ${metrics.fieldErrorRate.toFixed(2)}%`);

    console.log('\nToken usage:');
    console.log(result.usage);

    console.log('\n=======================================');

    console.log('\n========== QUALITY GATE ==========');
    console.log(`Status: ${qualityGate.status}`);
    console.log('Checks:', qualityGate.checks);

    if (qualityGate.failures.length > 0) {
      console.log('\nUnmet checks:');

      qualityGate.failures.forEach((failure) => {
        console.log(`- ${failure}`);
      });
    }

    console.log('==================================');

    if (!qualityGate.passed) {
      throw new Error('QUALITY GATE REJECTED.');
    }

    console.log('\nFull workflow completed successfully!');
  } finally {
    await browser.close();
  }
}

extractProductFromPage().catch((error: unknown) => {
  console.error('\nProcess error:', error);
  process.exitCode = 1;
});

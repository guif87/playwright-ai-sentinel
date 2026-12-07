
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
  console.log('Iniciando Playwright + Gemini...');

  const browser = await chromium.launch({ headless: true });

  try {
    const page = await browser.newPage();

    const productPage = pathToFileURL(
      resolve('test-data/product.html')
    ).href;

    await page.goto(productPage);

    console.log('Página acessada com sucesso.');

    const pageContent = await page.locator('main').innerText();

    console.log('\nConteúdo extraído pelo Playwright:');
    console.log(pageContent);

    console.log('\nEnviando conteúdo ao Gemini...');

    const result = await generateText({
      model: google('gemini-3.6-flash'),

      output: Output.object({
        schema: productSchema,
      }),

      prompt: `
        Extraia as informações do produto abaixo.

        Retorne:
        - title: nome do produto
        - price: preço apresentado
        - inStock: disponibilidade como boolean
        - confidenceScore: confiança da extração entre 0 e 1

        Não invente informações.
        Use somente o conteúdo fornecido.

        Conteúdo da página:
        ${pageContent}
      `,

      abortSignal: AbortSignal.timeout(90000),
    });

    console.log('\nProduto identificado pelo Gemini:');
    console.log(JSON.stringify(result.output, null, 2));

    // Ground Truth
    const expectedProduct = {
      title: 'Notebook Lenovo IdeaPad 3',
      price: 'R$ 3.499,00',
      inStock: true,
    };

    // Avaliação da resposta do Gemini
    const evaluation = evaluateProduct(
      {
        title: result.output.title,
        price: result.output.price,
        inStock: result.output.inStock,
      },
      expectedProduct
    );

    // Cálculo das métricas
    const metrics = calculateQualityMetrics([evaluation]);

    // Avaliação do Quality Gate
    const qualityGate = evaluateQualityGate(metrics);
    
    // Montagem do relatório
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

    // Preparando o nome único para cada execução
    const timestampForFile = generatedAt.replace(/[:.]/g, '-');

    const reportFileName = `execution-${timestampForFile}.json`;

    // Garantindo que a pasta reports exista
    await mkdir(resolve('reports'), { recursive: true });

    // Salvando o histórico da execução
    await writeFile(
      resolve('reports', reportFileName),
      JSON.stringify(report, null, 2),
      'utf-8'
    );

    // Atualizando o relatório mais recente
    await writeFile(
      resolve('reports', 'ai-quality-report.json'),
      JSON.stringify(report, null, 2),
      'utf-8'
    );

    console.log('\nRelatórios salvos com sucesso:');
    console.log(`- Histórico: reports/${reportFileName}`);
    console.log('- Última execução: reports/ai-quality-report.json');

    // Atualizando os dados do dashboard
    await generateDashboardData();

    console.log('- Dashboard atualizado: dashboard/data.json');

    // Relatório no terminal
    console.log('\n========== AI QUALITY REPORT ==========');

    console.log('\nAvaliação do produto:');
    console.log(`Status: ${evaluation.passed ? 'APROVADO' : 'REPROVADO'}`);
    console.log('Diferenças:', evaluation.differences);

    if (evaluation.errors.length > 0) {
      console.log('\nErros identificados:');
      evaluation.errors.forEach((error) => console.log(`- ${error}`));
    }

    console.log('\nMétricas de qualidade:');
    console.log(`Produtos avaliados: ${metrics.totalProducts}`);
    console.log(`Produtos aprovados: ${metrics.passedProducts}`);
    console.log(`Produtos reprovados: ${metrics.failedProducts}`);
    console.log(`Campos corretos: ${metrics.correctFields}`);
    console.log(`Campos incorretos: ${metrics.incorrectFields}`);
    console.log(`Accuracy: ${metrics.accuracy.toFixed(2)}%`);
    console.log(`Pass Rate: ${metrics.passRate.toFixed(2)}%`);
    console.log(`Field Error Rate: ${metrics.fieldErrorRate.toFixed(2)}%`);

    console.log('\nConsumo de tokens:');
    console.log(result.usage);

    console.log('\n=======================================');

    console.log('\n========== QUALITY GATE ==========');
    console.log(`Status: ${qualityGate.status}`);
    console.log('Critérios:', qualityGate.checks);

    if (qualityGate.failures.length > 0) {
      console.log('\nCritérios não atendidos:');

      qualityGate.failures.forEach((failure) => {
        console.log(`- ${failure}`);
      });
    }

    console.log('==================================');

    if (!qualityGate.passed) {
      throw new Error('QUALITY GATE REPROVADO.');
    }

    console.log('\nFluxo completo executado com sucesso!');
  } finally {
    await browser.close();
  }
}

extractProductFromPage().catch((error: unknown) => {
  console.error('\nErro no processo:', error);
  process.exitCode = 1;
});

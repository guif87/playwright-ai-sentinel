
import 'dotenv/config';

import { google } from '@ai-sdk/google';
import { generateText, Output } from 'ai';
import { z } from 'zod';

const productSchema = z.object({
  title: z.string(),
  price: z.string(),
  inStock: z.boolean(),
  confidenceScore: z.number().min(0).max(1),
});

async function extractProduct(): Promise<void> {
  console.log('Iniciando extração de produto com IA...');

  const productDescription = `
    Produto: Notebook Lenovo IdeaPad 3
    Preço: R$ 3.499,00
    Disponibilidade: Em estoque
  `;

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

      Dados:
      ${productDescription}
    `,

    abortSignal: AbortSignal.timeout(90000),
  });

  console.log('\nProduto extraído:');
  console.log(JSON.stringify(result.output, null, 2));

  console.log('\nConsumo de tokens:');
  console.log(result.usage);

  console.log('\nExtração concluída com sucesso!');
}

extractProduct().catch((error: unknown) => {
  console.error('Erro na extração:', error);
  process.exitCode = 1;
});

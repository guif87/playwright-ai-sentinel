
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
  console.log('Starting AI product extraction...');

  const productDescription = `
    Product: Lenovo IdeaPad 3 Laptop
    Price: $3,499.00
    Availability: In stock
  `;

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

      Data:
      ${productDescription}
    `,

    abortSignal: AbortSignal.timeout(90000),
  });

  console.log('\nExtracted product:');
  console.log(JSON.stringify(result.output, null, 2));

  console.log('\nToken usage:');
  console.log(result.usage);

  console.log('\nExtraction completed successfully!');
}

extractProduct().catch((error: unknown) => {
  console.error('Extraction error:', error);
  process.exitCode = 1;
});

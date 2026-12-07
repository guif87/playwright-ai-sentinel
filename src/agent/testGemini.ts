
import 'dotenv/config';

import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

async function testGemini() {
  try {
    console.log('Connecting to Google Gemini...');

    const result = await generateText({
      model: google('gemini-3.6-flash'),
      prompt: 'Explain in English, in three sentences, what test automation with Playwright is.',
    });

    console.log('\nGemini response:');
    console.log(result.text);

    console.log('\nTokens used:');
    console.log(result.usage);

    console.log('\nConnection established successfully!');
  } catch (error) {
    console.error('\nError connecting to Gemini:');
    console.error(error);
    process.exitCode = 1;
  }
}

testGemini();

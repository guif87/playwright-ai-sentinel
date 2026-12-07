
import 'dotenv/config';

import { google } from '@ai-sdk/google';
import { generateText } from 'ai';

async function testGemini() {
  try {
    console.log('Conectando ao Google Gemini...');

    const result = await generateText({
      model: google('gemini-3.6-flash'),
      prompt: 'Explique em português, em três frases, o que é automação de testes com Playwright.',
    });

    console.log('\nResposta do Gemini:');
    console.log(result.text);

    console.log('\nTokens utilizados:');
    console.log(result.usage);

    console.log('\nConexão realizada com sucesso!');
  } catch (error) {
    console.error('\nErro ao conectar com Gemini:');
    console.error(error);
    process.exitCode = 1;
  }
}

testGemini();

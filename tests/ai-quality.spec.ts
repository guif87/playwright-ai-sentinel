
import { test, expect } from '@playwright/test';

test('deve identificar preço incorreto na resposta da IA', async () => {
  // Ground Truth: valor verdadeiro da página
  const expectedProduct = {
    title: 'Notebook Lenovo IdeaPad 3',
    price: 'R$ 3.799,00',
    inStock: true,
  };

  // Simulação de resposta incorreta da IA
  const aiOutput = {
    title: 'Notebook Lenovo IdeaPad 3',
    price: 'R$ 3.499,00',
    inStock: true,
  };

  // Avaliação de qualidade
  expect(aiOutput.title).toBe(expectedProduct.title);

  expect(aiOutput.inStock).toBe(expectedProduct.inStock);

  // O preço deve ser identificado como incorreto
  expect(aiOutput.price).not.toBe(expectedProduct.price);

  console.log('Nome: PASSOU');
  console.log('Disponibilidade: PASSOU');
  console.log('Preço incorreto identificado: PASSOU');
});

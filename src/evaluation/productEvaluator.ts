
export type Product = {
  title: string;
  price: string;
  inStock: boolean;
};

export type ProductEvaluation = {
  passed: boolean;
  differences: {
    title: boolean;
    price: boolean;
    inStock: boolean;
  };
  errors: string[];
};

export function evaluateProduct(
  actual: Product,
  expected: Product
): ProductEvaluation {
  const differences = {
    title: actual.title !== expected.title,
    price: actual.price !== expected.price,
    inStock: actual.inStock !== expected.inStock,
  };

  const errors: string[] = [];

  if (differences.title) {
    errors.push(
      `Título incorreto: esperado "${expected.title}", recebido "${actual.title}"`
    );
  }

  if (differences.price) {
    errors.push(
      `Preço incorreto: esperado "${expected.price}", recebido "${actual.price}"`
    );
  }

  if (differences.inStock) {
    errors.push(
      `Disponibilidade incorreta: esperado "${expected.inStock}", recebido "${actual.inStock}"`
    );
  }

  return {
    passed: errors.length === 0,
    differences,
    errors,
  };
}

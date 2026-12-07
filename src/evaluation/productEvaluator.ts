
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
      `Incorrect title: expected "${expected.title}", received "${actual.title}"`
    );
  }

  if (differences.price) {
    errors.push(
      `Incorrect price: expected "${expected.price}", received "${actual.price}"`
    );
  }

  if (differences.inStock) {
    errors.push(
      `Incorrect availability: expected "${expected.inStock}", received "${actual.inStock}"`
    );
  }

  return {
    passed: errors.length === 0,
    differences,
    errors,
  };
}

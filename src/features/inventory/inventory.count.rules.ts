// Contagem de estoque (inventário). Funções puras.

export interface CountableProduct {
  id: string;
  name: string;
  sku: string;
  barcode: string | null;
  stock: number;
}

/** Quantidade contada por produto (só os que já foram contados). */
export type StockCounts = Record<string, number>;

export interface CountDifference {
  product: CountableProduct;
  counted: number;
  /** Positivo = sobrou (entra no estoque); negativo = faltou. */
  difference: number;
}

/** Texto digitado → quantidade. null = campo vazio (não contado); NaN = inválido. */
export function parseCountInput(text: string): number | null {
  const clean = text.trim();
  if (!clean) return null;
  return /^\d+$/.test(clean) ? Number(clean) : Number.NaN;
}

/** Só os produtos contados com quantidade diferente do sistema. */
export function getCountDifferences(products: CountableProduct[], counts: StockCounts): CountDifference[] {
  return products.flatMap((product) => {
    const counted = counts[product.id];
    if (counted === undefined || counted === product.stock) return [];
    return [{ product, counted, difference: counted - product.stock }];
  });
}

export function summarizeCount(products: CountableProduct[], counts: StockCounts) {
  const differences = getCountDifferences(products, counts);
  return {
    countedProducts: products.filter((product) => counts[product.id] !== undefined).length,
    totalProducts: products.length,
    changedProducts: differences.length,
    missingUnits: differences.filter((item) => item.difference < 0).reduce((total, item) => total - item.difference, 0),
    extraUnits: differences.filter((item) => item.difference > 0).reduce((total, item) => total + item.difference, 0),
  };
}

/** Leitor de código de barras ou digitação do código (SKU). */
export function findProductByCode(products: CountableProduct[], code: string): CountableProduct | null {
  const clean = code.trim().toLowerCase();
  if (!clean) return null;
  return (
    products.find((product) => product.barcode === clean.replace(/\D/g, "") && product.barcode) ??
    products.find((product) => product.sku.toLowerCase() === clean) ??
    null
  );
}

/** Busca por nome, código ou código de barras. */
export function filterCountableProducts(products: CountableProduct[], term: string): CountableProduct[] {
  const clean = term.trim().toLowerCase();
  if (!clean) return products;
  return products.filter(
    (product) => product.name.toLowerCase().includes(clean) || product.sku.toLowerCase().includes(clean) || (product.barcode ?? "").includes(clean),
  );
}

/** Some 1 ao contado (cada leitura do código de barras = 1 unidade). */
export function addOneToCount(counts: StockCounts, productId: string): StockCounts {
  return { ...counts, [productId]: (counts[productId] ?? 0) + 1 };
}

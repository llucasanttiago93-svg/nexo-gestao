/**
 * Sugestão de compra: olha quanto cada produto vendeu nos últimos dias
 * e diz quanto comprar para o estoque durar o tempo escolhido.
 */

export interface ReorderProduct {
  id: string;
  name: string;
  sku: string;
  stock: number;
  minStock: number;
  costPrice: number;
}

export interface ReorderSuggestion extends ReorderProduct {
  sold: number;
  dailyAverage: number;
  /** Dias até acabar no ritmo atual; null quando não vendeu no período. */
  daysLeft: number | null;
  suggestedQuantity: number;
}

export interface SaleMovement {
  productId: string;
  /** Venda entra negativa; cancelamento de venda, positiva. */
  quantity: number;
}

export const SALES_PERIOD_OPTIONS = [30, 60, 90] as const;
export const COVER_DAYS_OPTIONS = [15, 30, 45, 60] as const;

/** Quantidade vendida por produto (vendas menos cancelamentos). */
export function sumSoldByProduct(movements: SaleMovement[]): Record<string, number> {
  const sold: Record<string, number> = {};
  for (const movement of movements) {
    sold[movement.productId] = (sold[movement.productId] ?? 0) - movement.quantity;
  }
  return sold;
}

function suggestFor(product: ReorderProduct, sold: number, periodDays: number, coverDays: number): ReorderSuggestion {
  const netSold = Math.max(0, sold);
  const dailyAverage = netSold / periodDays;
  const stock = Math.max(0, product.stock);
  const needed = dailyAverage * coverDays + product.minStock - stock;

  return {
    ...product,
    sold: netSold,
    dailyAverage,
    daysLeft: dailyAverage > 0 ? Math.floor(stock / dailyAverage) : null,
    suggestedQuantity: Math.max(0, Math.ceil(needed)),
  };
}

function urgency(suggestion: ReorderSuggestion): number {
  if (suggestion.stock <= 0) return -1;
  return suggestion.daysLeft ?? Number.MAX_SAFE_INTEGER;
}

/** Produtos que precisam de compra, do mais urgente para o menos urgente. */
export function buildReorderSuggestions(
  products: ReorderProduct[],
  soldByProduct: Record<string, number>,
  options: { periodDays: number; coverDays: number },
): ReorderSuggestion[] {
  return products
    .map((product) => suggestFor(product, soldByProduct[product.id] ?? 0, options.periodDays, options.coverDays))
    .filter((suggestion) => suggestion.suggestedQuantity > 0)
    .sort((a, b) => urgency(a) - urgency(b) || b.suggestedQuantity - a.suggestedQuantity);
}

export function getReorderTotal(items: { quantity: number; unitCost: number }[]): number {
  return Math.round(items.reduce((total, item) => total + item.quantity * item.unitCost, 0) * 100) / 100;
}

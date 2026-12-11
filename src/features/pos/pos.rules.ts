import { POS_SEARCH_LIMIT } from "@/features/pos/pos.constants";

import type { PosProduct } from "@/features/pos/pos.types";

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/**
 * Busca do caixa: código de barras ou SKU exatos vêm primeiro; depois nome
 * ou SKU que contenham o texto. Sem acento e sem diferença de maiúsculas.
 */
export function searchPosProducts(products: PosProduct[], term: string): PosProduct[] {
  const query = normalize(term);

  if (!query) return [];

  const exact = products.filter(
    (product) => normalize(product.sku) === query || (product.barcode !== null && product.barcode === query),
  );
  const partial = products.filter(
    (product) =>
      !exact.includes(product) &&
      (normalize(product.name).includes(query) || normalize(product.sku).includes(query)),
  );

  return [...exact, ...partial].slice(0, POS_SEARCH_LIMIT);
}

/** Troco do pagamento em dinheiro; nunca negativo. */
export function calculateChange(total: number, received: number): number {
  return Math.max(Math.round((received - total) * 100) / 100, 0);
}

export interface PosCheckoutCheck {
  itemsCount: number;
  subtotal: number;
  discount: number;
  total: number;
  /** Só no dinheiro: valor entregue pelo cliente (0 = não informado). */
  received?: number;
}

/** Motivo para não finalizar a venda, ou `null` se está tudo certo. */
export function getCheckoutError(check: PosCheckoutCheck): string | null {
  if (check.itemsCount === 0) return "Adicione pelo menos um produto.";
  if (check.discount < 0) return "O desconto não pode ser negativo.";
  if (check.discount > check.subtotal) return "O desconto não pode ser maior que o subtotal.";
  if (check.received && check.received < check.total) return "O valor recebido é menor que o total.";

  return null;
}

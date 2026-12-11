import type { PurchaseDraftItem, PurchaseProduct } from "@/features/purchases/purchases.types";

export const PURCHASE_SEARCH_LIMIT = 8;
export const MAX_INSTALLMENTS = 120;

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Código de barras ou SKU exatos primeiro; depois nome ou SKU que contenham o texto (sem acento). */
export function searchPurchaseProducts(products: PurchaseProduct[], term: string): PurchaseProduct[] {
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

  return [...exact, ...partial].slice(0, PURCHASE_SEARCH_LIMIT);
}

export function calculateItemTotal(item: Pick<PurchaseDraftItem, "quantity" | "unitCost">): number {
  return roundMoney(item.quantity * item.unitCost);
}

export function calculatePurchaseTotal(items: Pick<PurchaseDraftItem, "quantity" | "unitCost">[]): number {
  return roundMoney(items.reduce((sum, item) => sum + item.quantity * item.unitCost, 0));
}

/** Valor aproximado de cada parcela (a última absorve os centavos no banco). */
export function calculateInstallmentValue(total: number, installments: number): number {
  if (installments < 1) return total;

  return roundMoney(total / installments);
}

/** Adiciona o produto à compra; se já estiver, soma 1 na quantidade. */
export function addDraftItem(items: PurchaseDraftItem[], product: PurchaseProduct): PurchaseDraftItem[] {
  if (items.some((item) => item.productId === product.id)) {
    return items.map((item) =>
      item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }

  return [
    ...items,
    { productId: product.id, name: product.name, sku: product.sku, quantity: 1, unitCost: product.costPrice },
  ];
}

export interface PurchaseCheck {
  supplierId: string;
  purchaseDate: string;
  installments: number;
  firstDueDate: string;
  items: Pick<PurchaseDraftItem, "quantity" | "unitCost">[];
}

/** Motivo para não registrar a compra, ou `null` se está tudo certo. */
export function getPurchaseError(check: PurchaseCheck): string | null {
  if (!check.supplierId) return "Escolha o fornecedor.";
  if (check.items.length === 0) return "Adicione pelo menos um produto.";
  if (check.items.some((item) => !Number.isInteger(item.quantity) || item.quantity <= 0)) {
    return "A quantidade de cada produto deve ser um número inteiro maior que zero.";
  }
  if (check.items.some((item) => !Number.isFinite(item.unitCost) || item.unitCost < 0)) {
    return "O custo de cada produto não pode ser negativo.";
  }
  if (!check.purchaseDate) return "Informe a data da compra.";
  if (!Number.isInteger(check.installments) || check.installments < 1 || check.installments > MAX_INSTALLMENTS) {
    return `O número de parcelas deve ser entre 1 e ${MAX_INSTALLMENTS}.`;
  }
  if (calculatePurchaseTotal(check.items) > 0 && !check.firstDueDate) {
    return "Informe o vencimento da primeira parcela.";
  }

  return null;
}

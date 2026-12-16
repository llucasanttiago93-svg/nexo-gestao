import type {
  OrderCreateItem,
  OrderCreateProduct,
} from "@/features/orders/orders.types";

function findItem(items: OrderCreateItem[], productId: string) {
  return items.find((item) => item.productId === productId);
}

/** Estoque que ainda pode entrar no pedido, descontando o que já está no carrinho. */
export function getAvailableStock(
  product: OrderCreateProduct,
  items: OrderCreateItem[],
): number {
  return product.stock - (findItem(items, product.id)?.quantity ?? 0);
}

/** Produtos que podem ser escolhidos: fora do carrinho ou com quantidade abaixo do estoque. */
export function getAddableProducts(
  products: OrderCreateProduct[],
  items: OrderCreateItem[],
): OrderCreateProduct[] {
  return products.filter((product) => {
    const item = findItem(items, product.id);

    return !item || item.quantity < product.stock;
  });
}

/** Limita a quantidade escolhida entre 1 e o estoque disponível. */
export function clampToAvailable(quantity: number, available: number): number {
  return Math.min(Math.max(1, quantity), Math.max(1, available));
}

const roundMoney = (value: number) => Math.round(value * 100) / 100;

/** Valor do item: preço × quantidade − desconto (o desconto nunca passa do valor do item). */
export function calculateLineTotal(unitPrice: number, quantity: number, discount = 0): number {
  const gross = roundMoney(unitPrice * quantity);
  return roundMoney(gross - Math.min(Math.max(discount, 0), gross));
}

function withQuantity(item: OrderCreateItem, quantity: number): OrderCreateItem {
  const discount = Math.min(item.discount ?? 0, roundMoney(item.unitPrice * quantity));
  return { ...item, quantity, discount, totalPrice: calculateLineTotal(item.unitPrice, quantity, discount) };
}

/** Preço e desconto escolhidos na hora (PDV); sem eles, o preço do cadastro e sem desconto. */
export interface LinePricing {
  unitPrice?: number;
  discount?: number;
}

/**
 * Adiciona o produto ao carrinho (ou soma à quantidade existente).
 * Devolve `null` se a nova quantidade passar do estoque.
 */
export function addProductToCart(
  items: OrderCreateItem[],
  product: OrderCreateProduct,
  quantity: number,
  pricing: LinePricing = {},
): OrderCreateItem[] | null {
  const existing = findItem(items, product.id);
  const newQuantity = (existing?.quantity ?? 0) + quantity;

  if (newQuantity > product.stock) {
    return null;
  }

  if (existing) {
    return items.map((item) =>
      item.productId === product.id ? withQuantity(item, newQuantity) : item,
    );
  }

  const unitPrice = pricing.unitPrice ?? product.price;
  const discount = pricing.discount ?? 0;
  return [
    ...items,
    {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity,
      unitPrice,
      discount,
      totalPrice: calculateLineTotal(unitPrice, quantity, discount),
    },
  ];
}

/** Muda quantidade, preço e desconto de um item (quantidade entre 1 e o estoque). */
export function updateCartLine(
  items: OrderCreateItem[],
  product: OrderCreateProduct,
  change: { quantity: number; unitPrice: number; discount: number },
): OrderCreateItem[] {
  const quantity = Math.max(1, Math.min(change.quantity, product.stock));
  const unitPrice = Math.max(change.unitPrice, 0);
  const discount = Math.min(Math.max(change.discount, 0), roundMoney(unitPrice * quantity));
  return items.map((item) =>
    item.productId === product.id ? { ...item, quantity, unitPrice, discount, totalPrice: calculateLineTotal(unitPrice, quantity, discount) } : item,
  );
}

/** Altera a quantidade de um item, sempre entre 1 e o estoque total do produto. */
export function changeCartItemQuantity(
  items: OrderCreateItem[],
  product: OrderCreateProduct,
  quantity: number,
): OrderCreateItem[] {
  const safeQuantity = Math.max(1, Math.min(quantity, product.stock));

  return items.map((item) =>
    item.productId === product.id ? withQuantity(item, safeQuantity) : item,
  );
}

export function removeCartItem(
  items: OrderCreateItem[],
  productId: string,
): OrderCreateItem[] {
  return items.filter((item) => item.productId !== productId);
}

export function calculateSubtotal(items: OrderCreateItem[]): number {
  return roundMoney(items.reduce((total, item) => total + item.totalPrice, 0));
}

/** Total = subtotal - desconto + frete, nunca negativo. */
export function calculateOrderTotal(
  subtotal: number,
  discount: number,
  shipping: number,
): number {
  return Math.max(subtotal - discount + shipping, 0);
}

/** Converte o texto digitado em valor monetário (inválido ou negativo vira 0). */
export function parseAmount(value: string): number {
  const numericValue = Number(value);

  return Number.isFinite(numericValue) ? Math.max(numericValue, 0) : 0;
}

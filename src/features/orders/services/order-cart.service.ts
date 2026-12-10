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

function withQuantity(item: OrderCreateItem, quantity: number): OrderCreateItem {
  return { ...item, quantity, totalPrice: quantity * item.unitPrice };
}

/**
 * Adiciona o produto ao carrinho (ou soma à quantidade existente).
 * Devolve `null` se a nova quantidade passar do estoque.
 */
export function addProductToCart(
  items: OrderCreateItem[],
  product: OrderCreateProduct,
  quantity: number,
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

  return [
    ...items,
    {
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity,
      unitPrice: product.price,
      totalPrice: product.price * quantity,
    },
  ];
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
  return items.reduce((total, item) => total + item.totalPrice, 0);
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

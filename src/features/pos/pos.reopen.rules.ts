import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosProduct } from "@/features/pos/pos.types";

import type { ReservedItem } from "@/features/orders/orders.edit.rules";

export type { ReservedItem };

/**
 * Monta o carrinho a partir do pedido reaberto, com o preço de hoje (o banco grava assim).
 * Produto apagado ou inativo fica de fora e vai para `missing`, para avisar.
 */
export function buildCartFromOrder(items: ReservedItem[], products: PosProduct[]): { items: OrderCreateItem[]; missing: string[] } {
  const cart: OrderCreateItem[] = [];
  const missing: string[] = [];
  for (const item of items) {
    const product = item.productId ? products.find((candidate) => candidate.id === item.productId) : undefined;
    if (!product) {
      missing.push(item.productName);
      continue;
    }
    const existing = cart.find((line) => line.productId === product.id);
    if (existing) {
      existing.quantity += item.quantity;
      existing.totalPrice = Math.round(existing.unitPrice * existing.quantity * 100) / 100;
      continue;
    }
    cart.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: item.quantity,
      unitPrice: product.price,
      totalPrice: Math.round(product.price * item.quantity * 100) / 100,
    });
  }
  return { items: cart, missing };
}

import { calculateLineTotal } from "@/features/orders/services/order-cart.service";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosProduct } from "@/features/pos/pos.types";

import type { ReservedItem } from "@/features/orders/orders.edit.rules";

export type { ReservedItem };

/** Item gravado no pedido, com o preço e o desconto combinados (pedidos antigos podem não ter). */
export interface SavedOrderItem extends ReservedItem {
  unitPrice?: number;
  discount?: number;
}

/**
 * Monta o carrinho a partir do pedido reaberto, com o preço e o desconto que foram combinados.
 * Produto apagado ou inativo fica de fora e vai para `missing`, para avisar.
 */
export function buildCartFromOrder(items: SavedOrderItem[], products: PosProduct[]): { items: OrderCreateItem[]; missing: string[] } {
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
      existing.discount = (existing.discount ?? 0) + (item.discount ?? 0);
      existing.totalPrice = calculateLineTotal(existing.unitPrice, existing.quantity, existing.discount);
      continue;
    }
    const unitPrice = item.unitPrice ?? product.price;
    const discount = item.discount ?? 0;
    cart.push({
      productId: product.id,
      productName: product.name,
      sku: product.sku,
      quantity: item.quantity,
      unitPrice,
      discount,
      totalPrice: calculateLineTotal(unitPrice, item.quantity, discount),
    });
  }
  return { items: cart, missing };
}

import type { OrderCreateItem, OrderCreateProduct, OrderDetails } from "@/features/orders/orders.types";

/** O que vai de um pedido antigo para o "Repetir pedido" (passa pela navegação). */
export interface OrderCopy {
  customerId: string;
  items: { productId: string; quantity: number }[];
  discount: number;
  shipping: number;
  paymentMethod: string | null;
  notes: string;
}

export function toOrderCopy(order: OrderDetails): OrderCopy {
  return {
    customerId: order.customerId ?? "",
    items: order.items.flatMap((item) => (item.productId ? [{ productId: item.productId, quantity: item.quantity }] : [])),
    discount: order.discount,
    shipping: order.shipping,
    paymentMethod: order.paymentMethod,
    notes: order.notes ?? "",
  };
}

/**
 * Monta o carrinho com o preço e o estoque de hoje.
 * Produto excluído ou sem estoque fica de fora; quantidade acima do estoque é reduzida. Os dois casos são avisados.
 */
export function buildCopiedCart(copy: OrderCopy, products: OrderCreateProduct[]) {
  const items: OrderCreateItem[] = [];
  const warnings: string[] = [];
  for (const line of copy.items) {
    const product = products.find((candidate) => candidate.id === line.productId);
    if (!product || product.stock <= 0) {
      warnings.push(product ? `${product.name}: sem estoque, ficou de fora.` : "Um produto do pedido antigo não existe mais e ficou de fora.");
      continue;
    }
    const quantity = Math.min(line.quantity, product.stock);
    if (quantity < line.quantity) warnings.push(`${product.name}: só há ${product.stock} em estoque, a quantidade foi reduzida.`);
    items.push({
      productId: product.id, productName: product.name, sku: product.sku,
      quantity, unitPrice: product.price, totalPrice: Math.round(quantity * product.price * 100) / 100,
    });
  }
  return { items, warnings };
}

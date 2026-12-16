import type { OrderCreateItem, OrderCreateProduct, OrderDetails } from "@/features/orders/orders.types";

/** O que vai de um pedido antigo para o "Repetir pedido" (passa pela navegação). */
export interface OrderCopy {
  customerId: string;
  /** Preço e desconto combinados no pedido (só a edição usa; "Repetir pedido" pega o preço de hoje). */
  items: { productId: string; quantity: number; unitPrice?: number; discount?: number }[];
  discount: number;
  shipping: number;
  paymentMethod: string | null;
  notes: string;
}

export function toOrderCopy(order: OrderDetails): OrderCopy {
  return {
    customerId: order.customerId ?? "",
    items: order.items.flatMap((item) =>
      item.productId ? [{ productId: item.productId, quantity: item.quantity, unitPrice: item.unitPrice, discount: item.discount }] : []),
    discount: order.discount,
    shipping: order.shipping,
    paymentMethod: order.paymentMethod,
    notes: order.notes ?? "",
  };
}

const round = (value: number) => Math.round(value * 100) / 100;

/**
 * Monta o carrinho com o estoque de hoje e o preço de hoje (ou, editando, o preço e o desconto do pedido).
 * Produto excluído ou sem estoque fica de fora; quantidade acima do estoque é reduzida. Os dois casos são avisados.
 */
export function buildCopiedCart(copy: OrderCopy, products: OrderCreateProduct[], keepPrices = false) {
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
    const unitPrice = keepPrices ? (line.unitPrice ?? product.price) : product.price;
    const discount = keepPrices ? Math.min(line.discount ?? 0, round(unitPrice * quantity)) : 0;
    items.push({
      productId: product.id, productName: product.name, sku: product.sku,
      quantity, unitPrice, discount, totalPrice: round(quantity * unitPrice - discount),
    });
  }
  return { items, warnings };
}

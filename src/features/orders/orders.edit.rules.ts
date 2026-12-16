/** Item já gravado no pedido em aberto (já saiu do estoque). */
export interface ReservedItem {
  productId: string | null;
  productName: string;
  quantity: number;
}

/**
 * Pedido em aberto já tirou os produtos do estoque. Ao mudar o pedido, o que está nele
 * conta como disponível de novo (para poder manter ou aumentar a quantidade).
 */
export function withReservedStock<T extends { id: string; stock: number }>(products: T[], reserved: ReservedItem[]): T[] {
  if (reserved.length === 0) return products;
  const extra = new Map<string, number>();
  for (const item of reserved) {
    if (item.productId) extra.set(item.productId, (extra.get(item.productId) ?? 0) + item.quantity);
  }
  return products.map((product) => (extra.has(product.id) ? { ...product, stock: product.stock + (extra.get(product.id) ?? 0) } : product));
}

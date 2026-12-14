/** Um item do kit (ex.: 2 × Shampoo). */
export interface KitItem {
  componentId: string;
  name: string;
  stock: number;
  quantity: number;
}

/** Adiciona o produto ao kit; se já está, soma a quantidade. */
export function addKitItem(items: KitItem[], item: KitItem): KitItem[] {
  const existing = items.find((current) => current.componentId === item.componentId);
  if (!existing) return [...items, item];
  return items.map((current) => (current.componentId === item.componentId ? { ...current, quantity: current.quantity + item.quantity } : current));
}

/** Quantos kits dá para montar com o estoque dos itens. */
export function countAvailableKits(items: KitItem[]): number {
  if (items.length === 0) return 0;
  return Math.max(Math.min(...items.map((item) => Math.floor(item.stock / item.quantity))), 0);
}

/** O que está errado na composição, ou null. */
export function getKitProblem(items: KitItem[]): string | null {
  if (items.some((item) => !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000)) {
    return "A quantidade de cada item vai de 1 a 1000.";
  }
  return null;
}

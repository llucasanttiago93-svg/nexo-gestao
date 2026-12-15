import type { PackageItem } from "@/features/shipping/shipping.types";

/** Produto e quantidade do carrinho (Novo pedido ou PDV). */
export interface CartLine {
  productId: string;
  quantity: number;
}

/** Peso e medidas do cadastro do produto. */
export type ProductSize = Omit<PackageItem, "quantity">;

const NO_SIZE: ProductSize = { weightKg: 0, widthCm: 0, heightCm: 0, lengthCm: 0 };

export const zipDigits = (zipCode: string) => zipCode.replace(/\D/g, "");

/** O que impede de cotar, ou null. */
export function getCartQuoteProblem(zipCode: string, lines: CartLine[]): string | null {
  if (lines.length === 0) return "Adicione os produtos para calcular o frete.";
  if (zipDigits(zipCode).length !== 8) return "Informe o CEP de entrega (8 números).";
  return null;
}

/** Itens do pacote a partir do carrinho (produto sem peso e medidas conta como zero e usa a caixa padrão). */
export function toPackageItems(lines: CartLine[], sizes: Map<string, ProductSize>): PackageItem[] {
  return lines.map((line) => ({ quantity: line.quantity, ...(sizes.get(line.productId) ?? NO_SIZE) }));
}

/** Muda quando o carrinho ou o CEP mudam: o preço calculado antes deixa de valer. */
export function cartQuoteKey(zipCode: string, lines: CartLine[]): string {
  const items = lines.map((line) => `${line.productId}x${line.quantity}`).sort().join(",");
  return `${zipDigits(zipCode)}|${items}`;
}

import type { StockAdjustmentInput, StockMovementType } from "@/features/inventory/inventory.types";

export const MOVEMENT_LABELS: Record<StockMovementType, string> = {
  initial: "Estoque inicial",
  sale: "Venda",
  sale_cancel: "Pedido cancelado",
  purchase: "Compra",
  adjustment: "Ajuste manual",
  return: "Devolução",
};

/** Link para o documento que gerou o movimento (pedido ou compra). */
export function getMovementLink(type: StockMovementType, referenceId: string | null): string | null {
  if (!referenceId) return null;
  if (type === "sale" || type === "sale_cancel" || type === "return") return `/orders/${referenceId}`;
  if (type === "purchase") return `/purchases/${referenceId}`;

  return null;
}

/** "+5" para entrada, "-2" para saída. */
export function formatMovementQuantity(quantity: number): string {
  return quantity > 0 ? `+${quantity}` : String(quantity);
}

/** Motivo para não ajustar, ou `null` se está tudo certo. */
export function getAdjustmentError(input: Pick<StockAdjustmentInput, "currentStock" | "newStock">): string | null {
  if (!Number.isInteger(input.newStock)) return "Informe o estoque como um número inteiro.";
  if (input.newStock < 0) return "O estoque não pode ser negativo.";
  if (input.newStock === input.currentStock) return "O estoque informado é igual ao atual.";

  return null;
}

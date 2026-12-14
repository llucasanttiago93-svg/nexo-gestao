import type {
  ManualMovementInput,
  ManualMovementKind,
  StockAdjustmentInput,
  StockMovementType,
} from "@/features/inventory/inventory.types";

export const MOVEMENT_LABELS: Record<StockMovementType, string> = {
  initial: "Estoque inicial",
  sale: "Venda",
  sale_cancel: "Pedido cancelado",
  purchase: "Compra",
  adjustment: "Ajuste manual",
  return: "Devolução",
  manual_in: "Entrada avulsa",
  loss: "Perda ou avaria",
  internal_use: "Uso interno",
  kit: "Venda ou devolução de kit",
};

/** Opções do lançamento manual, com uma frase de quando usar cada uma. */
export const MANUAL_MOVEMENT_OPTIONS: { value: ManualMovementKind; label: string; hint: string }[] = [
  { value: "manual_in", label: "Entrada avulsa", hint: "Chegou mercadoria sem ser por compra (brinde do fornecedor, troca, produção própria)." },
  { value: "loss", label: "Perda ou avaria", hint: "Quebrou, venceu, estragou ou sumiu." },
  { value: "internal_use", label: "Uso interno", hint: "Saiu para uso da própria loja, sem ser vendido." },
];

/** Quanto o estoque muda: entrada soma, perda e uso interno tiram. */
export function getManualMovementDelta(kind: ManualMovementKind, quantity: number): number {
  return kind === "manual_in" ? quantity : -quantity;
}

/** Motivo para não lançar, ou `null` se está tudo certo. */
export function getManualMovementError(input: Omit<ManualMovementInput, "notes">): string | null {
  if (!input.productId) return "Escolha o produto.";
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) return "Informe a quantidade como um número inteiro maior que zero.";
  if (input.currentStock + getManualMovementDelta(input.kind, input.quantity) < 0) {
    return `A saída é maior que o estoque (tem ${input.currentStock}).`;
  }

  return null;
}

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

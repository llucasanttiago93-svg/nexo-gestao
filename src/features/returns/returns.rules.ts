import type { OrderReturn, RefundMethod } from "@/features/returns/returns.types";

interface SoldItem {
  id: string;
  quantity: number;
  unitPrice: number;
}

interface OrderTotals {
  subtotal: number;
  discount: number;
  status: string;
  paymentStatus: string;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Quanto de cada item ainda pode voltar (vendido menos o que já foi devolvido). */
export function getReturnableQuantities(items: SoldItem[], returns: OrderReturn[]): Map<string, number> {
  const returned = new Map<string, number>();
  for (const item of returns.flatMap((entry) => entry.items)) {
    returned.set(item.orderItemId, (returned.get(item.orderItemId) ?? 0) + item.quantity);
  }
  return new Map(items.map((item) => [item.id, Math.max(item.quantity - (returned.get(item.id) ?? 0), 0)]));
}

/** Valor a devolver: itens escolhidos com o desconto do pedido dividido proporcionalmente (igual ao banco). */
export function estimateReturnAmount(items: SoldItem[], quantities: Record<string, number>, order: Pick<OrderTotals, "subtotal" | "discount">): number {
  const gross = items.reduce((sum, item) => sum + round((quantities[item.id] ?? 0) * item.unitPrice), 0);
  const factor = order.subtotal > 0 ? Math.max(order.subtotal - order.discount, 0) / order.subtotal : 1;
  return round(gross * factor);
}

/** Pode registrar devolução neste pedido? Null = pode; senão, o motivo. */
export function getReturnBlocker(order: Pick<OrderTotals, "status">, returnable: Map<string, number>): string | null {
  if (order.status === "cancelled") return "Pedido cancelado: o estoque e o dinheiro já voltaram.";
  if ([...returnable.values()].every((quantity) => quantity === 0)) return "Todos os itens deste pedido já foram devolvidos.";
  return null;
}

/** Confere a devolução antes de enviar. */
export function validateReturn(input: {
  quantities: Record<string, number>;
  returnable: Map<string, number>;
  refundMethod: RefundMethod;
  paymentStatus: string;
}): string | null {
  const chosen = Object.entries(input.quantities).filter(([, quantity]) => quantity > 0);
  if (chosen.length === 0) return "Informe quantas unidades de pelo menos um item voltaram.";
  for (const [id, quantity] of chosen) {
    if (!Number.isInteger(quantity)) return "Use números inteiros nas quantidades.";
    if (quantity > (input.returnable.get(id) ?? 0)) return "A quantidade devolvida passa do que foi vendido.";
  }
  if (input.refundMethod !== "none" && input.paymentStatus !== "paid") {
    return "Este pedido ainda tem valor em aberto. Receba o pagamento antes de devolver dinheiro, ou registre como troca.";
  }
  return null;
}

import { ORDER_STATUS_TABS } from "@/features/orders/orders.constants";

import type { Order, OrderStatusFilter } from "@/features/orders/orders.types";

/** Só faz sentido cobrar por PIX um pedido ativo que ainda não foi pago por inteiro. */
export function canChargeOrder(order: Pick<Order, "status" | "paymentStatus" | "total">): boolean {
  return order.status !== "cancelled" && order.paymentStatus !== "paid" && order.total > 0;
}

/**
 * Aviso antes de mudar o status: cancelar devolve o estoque e estorna o que já foi recebido;
 * reativar baixa o estoque de novo e reabre a cobrança. Null = pode mudar sem perguntar.
 */
export function getStatusChangeWarning(
  order: Pick<Order, "status" | "paymentStatus">,
  next: Order["status"],
): string | null {
  if (next === order.status) return null;
  if (next === "cancelled") {
    const money = order.paymentStatus === "paid" || order.paymentStatus === "partially_paid"
      ? " O valor já recebido sai do saldo da conta (estorno)."
      : " A cobrança em aberto é cancelada.";
    return `Cancelar este pedido? Os produtos voltam para o estoque.${money}`;
  }
  if (order.status === "cancelled") {
    return "Reativar este pedido? Os produtos saem do estoque de novo e a cobrança volta a ficar em aberto.";
  }
  return null;
}

/** Situação pedida no link (`/orders?status=...`): "pending" (link do painel) vira o grupo "Em aberto"; o que não existe, "Em aberto". */
export function parseStatusFilter(value: string | null): OrderStatusFilter {
  if (value === "pending") return "open";
  return ORDER_STATUS_TABS.find((tab) => tab.value === value)?.value ?? "open";
}

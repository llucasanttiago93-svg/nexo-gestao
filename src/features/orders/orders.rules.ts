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

/**
 * Pedido em aberto que ainda dá para mudar (produtos, cliente, frete...) ou reabrir no PDV:
 * em aberto ou confirmado e sem nada recebido. O banco confere de novo (nota, etiqueta, devolução).
 */
export function canEditOpenOrder(order: Pick<Order, "status" | "paymentStatus">): boolean {
  return (order.status === "pending" || order.status === "confirmed") && order.paymentStatus === "pending";
}

/** Motivo para não salvar o pedido em aberto, ou null se está tudo certo. */
export function getOpenOrderError(check: { itemsCount: number; subtotal: number; discount: number; shipping: number }): string | null {
  if (check.itemsCount === 0) return "Adicione pelo menos um produto.";
  if (check.discount < 0) return "O desconto não pode ser negativo.";
  if (check.discount > check.subtotal) return "O desconto não pode ser maior que o subtotal.";
  if (check.shipping < 0) return "O frete não pode ser negativo.";
  return null;
}

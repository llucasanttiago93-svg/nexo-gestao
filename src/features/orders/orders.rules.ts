import type { Order } from "@/features/orders/orders.types";

/** Só faz sentido cobrar por PIX um pedido ativo que ainda não foi pago por inteiro. */
export function canChargeOrder(order: Pick<Order, "status" | "paymentStatus" | "total">): boolean {
  return order.status !== "cancelled" && order.paymentStatus !== "paid" && order.total > 0;
}

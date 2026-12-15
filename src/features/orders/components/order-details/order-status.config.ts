import type {
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/orders.types";

export interface StatusBadge {
  label: string;
  className: string;
}

const NEUTRAL = "bg-slate-100 text-slate-700";

const ORDER_STATUS_BADGES: Record<OrderStatus, StatusBadge> = {
  pending: { label: "Em aberto", className: "bg-amber-50 text-amber-700" },
  confirmed: { label: "Confirmado", className: "bg-blue-50 text-blue-700" },
  processing: { label: "Processando", className: "bg-amber-50 text-amber-700" },
  shipped: { label: "Enviado", className: "bg-indigo-50 text-indigo-700" },
  completed: { label: "Concluído", className: "bg-green-50 text-green-700" },
  cancelled: { label: "Cancelado", className: "bg-red-50 text-red-700" },
};

const PAYMENT_STATUS_BADGES: Record<PaymentStatus, StatusBadge> = {
  pending: { label: "Não pago", className: NEUTRAL },
  paid: { label: "Pago", className: "bg-green-50 text-green-700" },
  partially_paid: { label: "Parcialmente pago", className: "bg-amber-50 text-amber-700" },
  refunded: { label: "Reembolsado", className: "bg-red-50 text-red-700" },
};

export function getOrderStatusBadge(status: string): StatusBadge {
  return ORDER_STATUS_BADGES[status as OrderStatus] ?? { label: status, className: NEUTRAL };
}

export function getPaymentStatusBadge(status: string): StatusBadge {
  return PAYMENT_STATUS_BADGES[status as PaymentStatus] ?? { label: status, className: NEUTRAL };
}

/** Opções do seletor de status (o rótulo de "processing" é diferente do selo). */
export const ORDER_STATUS_OPTIONS: Array<{ value: OrderStatus; label: string }> = [
  { value: "pending", label: "Em aberto" },
  { value: "confirmed", label: "Confirmado" },
  { value: "processing", label: "Em processamento" },
  { value: "shipped", label: "Enviado" },
  { value: "completed", label: "Concluído" },
  { value: "cancelled", label: "Cancelado" },
];

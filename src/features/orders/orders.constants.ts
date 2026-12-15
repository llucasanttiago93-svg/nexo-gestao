import type { OrderStatus, OrderStatusFilter } from "@/features/orders/orders.types";

export const PAYMENT_METHOD_OPTIONS = [
  { value: "pix", label: "Pix" },
  { value: "credit_card", label: "Cartão de crédito" },
  { value: "debit_card", label: "Cartão de débito" },
  { value: "cash", label: "Dinheiro" },
  { value: "bank_transfer", label: "Transferência bancária" },
  { value: "boleto", label: "Boleto" },
] as const;

/** Nome de cada forma de pagamento, para mostrar na tela. */
export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  pix: "Pix",
  credit_card: "Cartão de crédito",
  debit_card: "Cartão de débito",
  cash: "Dinheiro",
  bank_transfer: "Transferência",
  boleto: "Boleto",
  other: "Outra",
  multiple: "Vários (pagamento dividido)",
  on_account: "Fiado (a prazo)",
  customer_credit: "Saldo do cliente",
};

export function getPaymentMethodLabel(method: string | null | undefined): string {
  if (!method) return "Não informado";
  return PAYMENT_METHOD_LABELS[method] ?? method;
}

export const ORDER_STATUS_LABELS = {
  pending: "Em aberto",
  confirmed: "Confirmado",
  processing: "Processando",
  shipped: "Enviado",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const;

/** Pedidos que ainda não saíram (aparecem juntos em "Em aberto"). */
export const OPEN_ORDER_STATUSES: OrderStatus[] = ["pending", "confirmed", "processing"];

/** Abas de situação da lista de pedidos, na ordem do dia a dia. */
export const ORDER_STATUS_TABS: { value: OrderStatusFilter; label: string }[] = [
  { value: "open", label: "Em aberto" },
  { value: "shipped", label: "Enviados" },
  { value: "completed", label: "Concluídos" },
  { value: "cancelled", label: "Cancelados" },
  { value: "all", label: "Todos" },
];

/** Onde a venda aconteceu. Ajuda a ver quanto cada canal vende e, depois, ligar os marketplaces. */
export const SALES_CHANNEL_OPTIONS = [
  { value: "store", label: "Loja física" },
  { value: "whatsapp", label: "WhatsApp ou telefone" },
  { value: "site", label: "Site próprio" },
  { value: "instagram", label: "Instagram" },
  { value: "mercado_livre", label: "Mercado Livre" },
  { value: "shopee", label: "Shopee" },
  { value: "tiktok", label: "TikTok Shop" },
  { value: "other", label: "Outro" },
] as const;

export type SalesChannel = (typeof SALES_CHANNEL_OPTIONS)[number]["value"];

export function getSalesChannelLabel(channel: string | null | undefined): string {
  return SALES_CHANNEL_OPTIONS.find((option) => option.value === channel)?.label ?? "Não informado";
}

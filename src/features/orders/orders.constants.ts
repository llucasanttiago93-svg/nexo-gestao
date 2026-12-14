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
  pending: "Pendente",
  confirmed: "Confirmado",
  processing: "Processando",
  shipped: "Enviado",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const;

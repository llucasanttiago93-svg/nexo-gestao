export const PAYMENT_METHOD_OPTIONS = [
  { value: "pix", label: "Pix" },
  { value: "credit_card", label: "Cartão de crédito" },
  { value: "debit_card", label: "Cartão de débito" },
  { value: "cash", label: "Dinheiro" },
  { value: "bank_transfer", label: "Transferência bancária" },
] as const;

export const ORDER_STATUS_LABELS = {
  pending: "Pendente",
  confirmed: "Confirmado",
  processing: "Processando",
  shipped: "Enviado",
  completed: "Concluído",
  cancelled: "Cancelado",
} as const;

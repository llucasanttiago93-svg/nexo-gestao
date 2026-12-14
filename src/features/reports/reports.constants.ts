/** Formas de pagamento do filtro dos relatórios. */
export const REPORT_PAYMENT_METHOD_OPTIONS = [
  { value: "pix", label: "Pix" },
  { value: "credit_card", label: "Cartão de crédito" },
  { value: "debit_card", label: "Cartão de débito" },
  { value: "cash", label: "Dinheiro" },
  { value: "bank_transfer", label: "Transferência" },
  { value: "boleto", label: "Boleto" },
  { value: "multiple", label: "Vários (pagamento dividido)" },
] as const;

/** Quantos clientes carregar no filtro (lista simples, sem busca). */
export const REPORT_CUSTOMER_OPTIONS_LIMIT = 1000;

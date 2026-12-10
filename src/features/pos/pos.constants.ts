import type { PosPaymentMethod } from "@/features/pos/pos.types";

export const POS_PAYMENT_METHODS: { value: PosPaymentMethod; label: string }[] = [
  { value: "cash", label: "Dinheiro" },
  { value: "pix", label: "Pix" },
  { value: "debit_card", label: "Débito" },
  { value: "credit_card", label: "Crédito" },
];

/** Quantos produtos mostrar na busca do caixa. */
export const POS_SEARCH_LIMIT = 8;

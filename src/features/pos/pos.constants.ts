import type { PosPaymentMethod, PosTab } from "@/features/pos/pos.types";

/** Abas da venda: produto, cliente e pagamento (atalhos como no Bling). */
export const POS_TABS: { value: PosTab; label: string; key: string }[] = [
  { value: "product", label: "Produto", key: "Alt+Z" },
  { value: "customer", label: "Cliente", key: "Alt+C" },
  { value: "payment", label: "Pagamento", key: "Alt+B" },
];

/** Formas de pagamento da parcela. Depois vão vir do cadastro da empresa (Crédito Máquina 2x, Pix Inter...). */
export const POS_PAYMENT_METHODS: { value: PosPaymentMethod; label: string }[] = [
  { value: "cash", label: "Dinheiro" },
  { value: "pix", label: "Pix" },
  { value: "debit_card", label: "Débito" },
  { value: "credit_card", label: "Crédito" },
  { value: "on_account", label: "Fiado (pagar depois)" },
  { value: "customer_credit", label: "Saldo do cliente" },
];

export const POS_METHOD_LABELS: Record<PosPaymentMethod, string> = {
  cash: "Dinheiro",
  pix: "Pix",
  debit_card: "Débito",
  credit_card: "Crédito",
  other: "Outra",
  on_account: "Fiado (pagar depois)",
  customer_credit: "Saldo do cliente",
};

/** Atalhos de teclado do caixa (aparecem na tela para quem quiser usar). */
export const POS_SHORTCUTS: { key: string; label: string }[] = [
  { key: "Alt+Z/C/B", label: "Produto, cliente, pagamento" },
  { key: "F2", label: "Buscar produto" },
  { key: "F4", label: "Desconto" },
  { key: "F9", label: "Finalizar venda" },
  { key: "Esc", label: "Limpar busca" },
];

/** Quantos produtos mostrar na busca do caixa. */
export const POS_SEARCH_LIMIT = 8;

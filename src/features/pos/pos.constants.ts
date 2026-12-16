import type { PosPaymentMethod, PosTab } from "@/features/pos/pos.types";

/** Abas da venda: produto, cliente e pagamento (atalhos como no Bling). */
export const POS_TABS: { value: PosTab; label: string; key: string }[] = [
  { value: "product", label: "Produto", key: "Alt+Z" },
  { value: "customer", label: "Cliente", key: "Alt+C" },
  { value: "payment", label: "Pagamento", key: "Alt+B" },
];

export const POS_PAYMENT_METHODS: { value: PosPaymentMethod; label: string; key: string }[] = [
  { value: "cash", label: "Dinheiro", key: "Alt+1" },
  { value: "pix", label: "Pix", key: "Alt+2" },
  { value: "debit_card", label: "Débito", key: "Alt+3" },
  { value: "credit_card", label: "Crédito", key: "Alt+4" },
  { value: "on_account", label: "Fiado", key: "Alt+5" },
  { value: "customer_credit", label: "Saldo do cliente", key: "Alt+6" },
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

/** Prazo padrão do fiado, em dias. */
export const ON_ACCOUNT_DEFAULT_DAYS = 30;

/** Atalhos de teclado do caixa (aparecem na tela para quem quiser usar). */
export const POS_SHORTCUTS: { key: string; label: string }[] = [
  { key: "Alt+Z/C/B", label: "Produto, cliente, pagamento" },
  { key: "F2", label: "Buscar produto" },
  { key: "F4", label: "Desconto" },
  { key: "Alt+1 a 6", label: "Forma de pagamento" },
  { key: "F9", label: "Finalizar venda" },
  { key: "Esc", label: "Limpar busca" },
];

/** Quantos produtos mostrar na busca do caixa. */
export const POS_SEARCH_LIMIT = 8;

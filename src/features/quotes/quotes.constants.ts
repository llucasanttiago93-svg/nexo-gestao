import type { QuoteDisplayStatus, QuoteStatus } from "@/features/quotes/quotes.types";

export const QUOTE_STATUS_LABELS: Record<QuoteDisplayStatus, string> = {
  open: "Aguardando o cliente",
  approved: "Aprovado",
  rejected: "Recusado",
  converted: "Virou pedido",
  expired: "Vencido",
};

export const QUOTE_STATUS_VARIANTS: Record<QuoteDisplayStatus, "default" | "success" | "warning" | "danger"> = {
  open: "default",
  approved: "success",
  rejected: "danger",
  converted: "success",
  expired: "warning",
};

export const QUOTE_STATUS_FILTERS: { value: QuoteStatus | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "open", label: "Aguardando" },
  { value: "approved", label: "Aprovados" },
  { value: "converted", label: "Viraram pedido" },
  { value: "rejected", label: "Recusados" },
];

/** Validade padrão do orçamento, em dias. */
export const DEFAULT_QUOTE_VALIDITY_DAYS = 7;

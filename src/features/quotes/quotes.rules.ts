// Regras do orçamento. Funções puras.

import { DEFAULT_QUOTE_VALIDITY_DAYS } from "@/features/quotes/quotes.constants";

import type { CreateQuoteInput, Quote, QuoteDisplayStatus } from "@/features/quotes/quotes.types";

const toDateText = (date: Date) => date.toISOString().slice(0, 10);

/** Data de validade sugerida (hoje + 7 dias), no formato AAAA-MM-DD. */
export function getDefaultValidUntil(today = new Date(), days = DEFAULT_QUOTE_VALIDITY_DAYS): string {
  const date = new Date(today.getTime());
  date.setDate(date.getDate() + days);
  return toDateText(date);
}

/** Aberto ou aprovado e já passou da validade = vencido. */
export function getQuoteDisplayStatus(quote: Pick<Quote, "status" | "validUntil">, today = new Date()): QuoteDisplayStatus {
  const pending = quote.status === "open" || quote.status === "approved";
  if (pending && quote.validUntil && quote.validUntil < toDateText(today)) return "expired";
  return quote.status;
}

export function canConvertQuote(quote: Pick<Quote, "status">): boolean {
  return quote.status === "open" || quote.status === "approved";
}

/** O que impede de salvar o orçamento, ou null. */
export function getQuoteProblem(input: CreateQuoteInput, subtotal: number, today = new Date()): string | null {
  if (!input.customerId) return "Escolha o cliente.";
  if (input.items.length === 0) return "Adicione pelo menos um produto.";
  if (input.discount < 0 || input.shipping < 0) return "Desconto e frete não podem ser negativos.";
  if (input.discount > subtotal) return "O desconto não pode ser maior que o valor dos produtos.";
  if (input.validUntil && input.validUntil < toDateText(today)) return "A validade não pode ser uma data que já passou.";
  return null;
}

/** Texto pronto para mandar ao cliente pelo WhatsApp. */
export function buildQuoteMessage(
  quote: Pick<Quote, "number" | "total" | "validUntil" | "customerName">,
  items: { productName: string; quantity: number }[],
  format: { currency: (value: number) => string; date: (value: string) => string },
): string {
  const lines = items.map((item) => `• ${item.quantity}x ${item.productName}`);
  const validity = quote.validUntil ? `\nVálido até ${format.date(quote.validUntil)}.` : "";
  return `Olá, ${quote.customerName}! Segue o orçamento #${quote.number}:\n${lines.join("\n")}\nTotal: ${format.currency(quote.total)}.${validity}`;
}

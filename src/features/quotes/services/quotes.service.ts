import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { canConvertQuote, getQuoteProblem } from "@/features/quotes/quotes.rules";
import {
  callConvertQuote,
  callCreateQuote,
  callSetQuoteStatus,
  findQuoteById,
  findQuotesPage,
} from "@/features/quotes/repositories/quotes.repository";
import { buildPagination, resolvePageWindow } from "@/utils/pagination";

import type { CreateQuoteInput, GetQuotesParams, QuoteDetails, QuotesResult, QuoteStatus } from "@/features/quotes/quotes.types";

export async function getQuotes(params: GetQuotesParams = {}): Promise<QuotesResult> {
  const window = resolvePageWindow(params.page, params.pageSize);
  const { quotes, total } = await findQuotesPage(await getCurrentOrganizationId(), window, params.status);
  return { quotes, ...buildPagination(total, window) };
}

export async function getQuote(id: string): Promise<QuoteDetails> {
  return findQuoteById(await getCurrentOrganizationId(), id);
}

/** Confere e salva. Os preços vêm do cadastro do produto (calculados no banco). */
export async function createQuote(input: CreateQuoteInput, subtotal: number): Promise<string> {
  const problem = getQuoteProblem(input, subtotal);
  if (problem) throw new Error(problem);
  return (await callCreateQuote(input)).quoteId;
}

export async function changeQuoteStatus(id: string, status: Exclude<QuoteStatus, "converted">): Promise<void> {
  await callSetQuoteStatus(id, status);
}

/** Vira pedido: baixa o estoque e cria a conta a receber. Devolve o id do pedido. */
export async function convertQuoteToOrder(quote: Pick<QuoteDetails, "id" | "status">): Promise<string> {
  if (!canConvertQuote(quote)) throw new Error("Este orçamento não pode mais virar pedido.");
  return callConvertQuote(quote.id);
}

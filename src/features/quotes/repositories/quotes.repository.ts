import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import {
  QUOTE_DETAILS_SELECT,
  QUOTE_LIST_SELECT,
  mapQuote,
  mapQuoteItem,
  type QuoteItemRow,
  type QuoteRow,
} from "@/features/quotes/repositories/quote.mapper";

import type { CreateQuoteInput, GetQuotesParams, Quote, QuoteDetails, QuoteStatus } from "@/features/quotes/quotes.types";
import type { PageWindow } from "@/utils/pagination";

const MISSING_CODES = new Set(["42P01", "PGRST205", "PGRST202"]);

function assertActivated(code: string | undefined) {
  if (code && MISSING_CODES.has(code)) {
    throw new SystemError("Os orçamentos ainda não estão prontos nesta conta", `[${code}] Tabelas ou funções de orçamento não existem (migração 031).`);
  }
}

export async function findQuotesPage(
  organizationId: string,
  window: PageWindow,
  status: GetQuotesParams["status"],
): Promise<{ quotes: Quote[]; total: number }> {
  let query = supabase.from("quotes").select(QUOTE_LIST_SELECT, { count: "exact" }).eq("organization_id", organizationId);
  if (status && status !== "all") query = query.eq("status", status);

  const { data, error, count } = await query.order("number", { ascending: false }).range(window.from, window.to);

  assertActivated(error?.code);
  throwIfError(error, "Não foi possível carregar os orçamentos");
  return { quotes: ((data ?? []) as unknown as QuoteRow[]).map(mapQuote), total: count ?? 0 };
}

export async function findQuoteById(organizationId: string, quoteId: string): Promise<QuoteDetails> {
  const { data, error } = await supabase
    .from("quotes")
    .select(QUOTE_DETAILS_SELECT)
    .eq("organization_id", organizationId)
    .eq("id", quoteId)
    .single();

  assertActivated(error?.code);
  throwIfError(error, "Não foi possível carregar o orçamento");

  const row = data as unknown as QuoteRow & { quote_items: QuoteItemRow[] };
  return {
    ...mapQuote(row),
    customerPhone: row.customers?.phone ?? null,
    customerEmail: row.customers?.email ?? null,
    items: (row.quote_items ?? []).map(mapQuoteItem),
  };
}

export async function callCreateQuote(input: CreateQuoteInput): Promise<{ quoteId: string; number: number }> {
  const { data, error } = await supabase.rpc("create_quote", {
    p_customer_id: input.customerId,
    p_items: input.items,
    p_discount: input.discount,
    p_shipping: input.shipping,
    p_payment_method: input.paymentMethod,
    p_notes: input.notes,
    p_valid_until: input.validUntil,
  });

  assertActivated(error?.code);
  throwIfError(error, "Não foi possível salvar o orçamento");
  const result = data as { quote_id: string; number: number };
  return { quoteId: result.quote_id, number: result.number };
}

export async function callSetQuoteStatus(quoteId: string, status: Exclude<QuoteStatus, "converted">): Promise<void> {
  const { error } = await supabase.rpc("set_quote_status", { p_quote_id: quoteId, p_status: status });
  throwIfError(error, "Não foi possível mudar a situação do orçamento");
}

export async function callConvertQuote(quoteId: string): Promise<string> {
  const { data, error } = await supabase.rpc("convert_quote_to_order", { p_quote_id: quoteId });
  throwIfError(error, "Não foi possível transformar o orçamento em pedido");
  return data as string;
}

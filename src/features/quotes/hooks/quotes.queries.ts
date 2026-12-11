import { useQuery } from "@tanstack/react-query";

import { quotesQueryKeys } from "@/features/quotes/hooks/quotes.keys";
import { getQuote, getQuotes } from "@/features/quotes/services/quotes.service";

import type { GetQuotesParams } from "@/features/quotes/quotes.types";

export function useQuotesQuery(params: GetQuotesParams) {
  return useQuery({ queryKey: quotesQueryKeys.list(params), queryFn: () => getQuotes(params), placeholderData: (previous) => previous });
}

export function useQuoteQuery(id: string | undefined) {
  return useQuery({ queryKey: quotesQueryKeys.detail(id ?? ""), queryFn: () => getQuote(id as string), enabled: Boolean(id) });
}

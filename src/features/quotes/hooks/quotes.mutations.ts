import { useMutation } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { quotesQueryKeys } from "@/features/quotes/hooks/quotes.keys";
import { changeQuoteStatus, convertQuoteToOrder, createQuote } from "@/features/quotes/services/quotes.service";

import type { CreateQuoteInput, QuoteDetails, QuoteStatus } from "@/features/quotes/quotes.types";

const invalidateQuotes = () => queryClient.invalidateQueries({ queryKey: quotesQueryKeys.all });

/** Pedido novo mexe em pedidos, painel, financeiro e estoque. */
const AFTER_ORDER_KEYS = [["orders"], ["dashboard"], ["finance"], ["products"]];

export function useCreateQuoteMutation() {
  return useMutation({
    mutationFn: ({ input, subtotal }: { input: CreateQuoteInput; subtotal: number }) => createQuote(input, subtotal),
    onSuccess: invalidateQuotes,
  });
}

export function useChangeQuoteStatusMutation() {
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: Exclude<QuoteStatus, "converted"> }) => changeQuoteStatus(id, status),
    onSuccess: invalidateQuotes,
  });
}

export function useConvertQuoteMutation() {
  return useMutation({
    mutationFn: (quote: Pick<QuoteDetails, "id" | "status">) => convertQuoteToOrder(quote),
    onSuccess: async () => {
      await invalidateQuotes();
      for (const queryKey of AFTER_ORDER_KEYS) void queryClient.invalidateQueries({ queryKey });
    },
  });
}

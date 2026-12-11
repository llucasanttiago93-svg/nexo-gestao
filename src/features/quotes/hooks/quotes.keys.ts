import type { GetQuotesParams } from "@/features/quotes/quotes.types";

export const quotesQueryKeys = {
  all: ["quotes"] as const,
  list: (params?: GetQuotesParams) => [...quotesQueryKeys.all, "list", params ?? {}] as const,
  detail: (id: string) => [...quotesQueryKeys.all, "detail", id] as const,
};

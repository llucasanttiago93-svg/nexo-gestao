import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

import { reportError } from "@/lib/error-reporting";

function describeKey(key: readonly unknown[] | undefined): string {
  return key?.length ? String(key[0]) : "sem nome";
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error, query) => reportError(error, `Carregar dados: ${describeKey(query.queryKey)}`),
  }),
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) =>
      reportError(error, `Salvar: ${describeKey(mutation.options.mutationKey)}`),
  }),
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

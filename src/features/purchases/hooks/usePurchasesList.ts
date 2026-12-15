import { useState } from "react";

import { usePurchasesQuery } from "@/features/purchases/hooks/purchases.queries";
import { useDebounce } from "@/hooks/useDebounce";
import { presetSelection, type PeriodSelection } from "@/utils/period";

const PAGE_SIZE = 10;

/** Lista de compras: busca (número ou fornecedor), data da compra (abre em "Este mês") e página. */
export function usePurchasesList() {
  const [page, setPage] = useState(1);
  const [period, setPeriodState] = useState<PeriodSelection | null>(() => presetSelection("this_month"));
  const [search, setSearchState] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  const query = usePurchasesQuery({ page, pageSize: PAGE_SIZE, period, search: debouncedSearch });

  return {
    query, page, setPage, pageSize: PAGE_SIZE,
    period, setPeriod: (value: PeriodSelection | null) => { setPeriodState(value); setPage(1); },
    search, setSearch: (value: string) => { setSearchState(value); setPage(1); },
    isSearching: Boolean(debouncedSearch.trim()),
  };
}

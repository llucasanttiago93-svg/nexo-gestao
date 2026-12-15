import { useState } from "react";

import { useFiscalDocumentsQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { useDebounce } from "@/hooks/useDebounce";
import { presetSelection, type PeriodSelection } from "@/utils/period";

import type { FiscalDocumentStatus } from "@/features/fiscal/fiscal.types";

const PAGE_SIZE = 20;

/** Lista de notas: busca, data da nota (abre em "Este mês"), situação e página. */
export function useInvoicesList() {
  const [page, setPage] = useState(1);
  const [status, setStatusState] = useState<FiscalDocumentStatus | "all">("all");
  const [period, setPeriodState] = useState<PeriodSelection | null>(() => presetSelection("this_month"));
  const [search, setSearchState] = useState("");
  const debouncedSearch = useDebounce(search, 250);
  // Buscando um número, procura em todas as datas (a nota pode ser antiga).
  const searchingNumber = /^\d+$/.test(debouncedSearch.trim());
  const query = useFiscalDocumentsQuery({ page, pageSize: PAGE_SIZE, status, period: searchingNumber ? null : period, search: debouncedSearch });

  function reset<T>(setter: (value: T) => void) {
    return (value: T) => { setter(value); setPage(1); };
  }

  return {
    query, page, setPage, pageSize: PAGE_SIZE,
    status, setStatus: reset(setStatusState),
    period, setPeriod: reset(setPeriodState),
    search, setSearch: reset(setSearchState),
    isFiltered: status !== "all" || Boolean(debouncedSearch.trim()),
  };
}

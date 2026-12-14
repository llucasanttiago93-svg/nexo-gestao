import { useState } from "react";

import { useDebounce } from "@/hooks/useDebounce";
import { useStockHistoryQuery } from "@/features/inventory/hooks/inventory.hooks";

import type { StockHistoryFilters } from "@/features/inventory/inventory.types";

const PAGE_SIZE = 20;
const INITIAL: StockHistoryFilters = { type: "", period: "30d", search: "" };

/** Histórico de entradas e saídas de todos os produtos, com filtros. Trocar filtro volta à página 1. */
export function useStockHistory() {
  const [filters, setFilters] = useState<StockHistoryFilters>(INITIAL);
  const [page, setPage] = useState(1);
  const search = useDebounce(filters.search, 350);
  const query = useStockHistoryQuery({ ...filters, search }, page, PAGE_SIZE);

  function update(changes: Partial<StockHistoryFilters>) {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(1);
  }

  return {
    filters,
    update,
    clear: () => update(INITIAL),
    hasFilters: filters.type !== INITIAL.type || filters.period !== INITIAL.period || filters.search !== "",
    page,
    setPage,
    query,
  };
}

import { useState } from "react";

import { useProductsQuery } from "@/features/products/hooks/products.queries";
import { useDebounce } from "@/hooks/useDebounce";

import type { ProductStatusFilter } from "@/features/products/products.types";

export const PRODUCTS_PAGE_SIZE = 10;

/** Filtros e paginação da listagem; mudar qualquer filtro volta para a página 1. */
export function useProductsList() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [status, setStatus] = useState<ProductStatusFilter>("all");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 200);

  const query = useProductsQuery({
    search: debouncedSearch,
    categoryId,
    status,
    page,
    pageSize: PRODUCTS_PAGE_SIZE,
  });

  function withPageReset<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      setPage(1);
    };
  }

  function clearFilters() {
    setCategoryId("");
    setStatus("all");
    setPage(1);
  }

  return {
    query,
    filters: { search, categoryId, status },
    page,
    setPage,
    setSearch: withPageReset(setSearch),
    setCategoryId: withPageReset(setCategoryId),
    setStatus: withPageReset(setStatus),
    clearFilters,
  };
}

import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useProductsQuery } from "@/features/products/hooks/products.queries";
import { useDebounce } from "@/hooks/useDebounce";

import type { ProductStatusFilter, ProductStockFilter } from "@/features/products/products.types";

export const PRODUCTS_PAGE_SIZE = 10;

function toStockFilter(value: string | null): ProductStockFilter {
  return value === "low" || value === "out" ? value : "all";
}

/** Filtros e paginação da listagem; mudar qualquer filtro volta para a página 1. */
export function useProductsList() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  // Como no Bling: a lista abre nos produtos ativos.
  const [status, setStatus] = useState<ProductStatusFilter>("active");
  const [searchParams] = useSearchParams();
  // O painel abre a lista já filtrada (ex.: /products?stock=low).
  const [stock, setStock] = useState<ProductStockFilter>(() => toStockFilter(searchParams.get("stock")));
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 200);

  const query = useProductsQuery({
    search: debouncedSearch,
    categoryId,
    status,
    stock,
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
    setStatus("active");
    setStock("all");
    setPage(1);
  }

  return {
    query,
    filters: { search, categoryId, status, stock },
    page,
    setPage,
    setSearch: withPageReset(setSearch),
    setCategoryId: withPageReset(setCategoryId),
    setStatus: withPageReset(setStatus),
    setStock: withPageReset(setStock),
    clearFilters,
  };
}

import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useSuppliersQuery } from "@/features/suppliers/hooks/suppliers.queries";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 200;

/** Busca, paginação e sincronização dos filtros da listagem com a URL. */
export function useSuppliersList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, SEARCH_DELAY_MS);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    const params = new URLSearchParams();

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    if (page > 1) {
      params.set("page", String(page));
    }

    setSearchParams(params, { replace: true });
  }, [debouncedSearch, page, setSearchParams]);

  const query = useSuppliersQuery({
    search: debouncedSearch,
    page,
    pageSize: PAGE_SIZE,
  });

  return {
    search,
    setSearch,
    debouncedSearch,
    setPage,
    query,
    suppliers: query.data?.suppliers ?? [],
  };
}

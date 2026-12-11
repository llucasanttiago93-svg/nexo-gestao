import { useState } from "react";

import { useFiscalDocumentsQuery } from "@/features/fiscal/hooks/fiscal.queries";

import type { FiscalDocumentStatus } from "@/features/fiscal/fiscal.types";

const PAGE_SIZE = 20;

/** Lista de notas com filtro de situação e paginação. */
export function useInvoicesList() {
  const [page, setPage] = useState(1);
  const [status, setStatusState] = useState<FiscalDocumentStatus | "all">("all");
  const query = useFiscalDocumentsQuery({ page, pageSize: PAGE_SIZE, status });

  const setStatus = (value: FiscalDocumentStatus | "all") => {
    setStatusState(value);
    setPage(1);
  };

  return { query, page, setPage, status, setStatus, pageSize: PAGE_SIZE };
}

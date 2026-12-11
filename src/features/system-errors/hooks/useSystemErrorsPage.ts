import { useState } from "react";

import { useSystemErrorsQuery } from "@/features/system-errors/hooks/system-errors.queries";

/** Página atual da lista de erros do sistema. */
export function useSystemErrorsPage() {
  const [page, setPage] = useState(1);
  const query = useSystemErrorsQuery({ page });

  return { query, setPage };
}

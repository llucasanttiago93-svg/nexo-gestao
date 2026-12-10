export interface PageWindow {
  page: number;
  pageSize: number;
  /** Índice inicial (inclusivo) para `.range()`. */
  from: number;
  /** Índice final (inclusivo) para `.range()`. */
  to: number;
}

export interface PaginatedResult {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Normaliza página e tamanho (mínimo 1) e calcula o intervalo de linhas. */
export function resolvePageWindow(
  page: number | undefined,
  pageSize: number | undefined,
  defaultPageSize = 10,
): PageWindow {
  const safePage = Math.max(page ?? 1, 1);
  const safePageSize = Math.max(pageSize ?? defaultPageSize, 1);
  const from = (safePage - 1) * safePageSize;

  return {
    page: safePage,
    pageSize: safePageSize,
    from,
    to: from + safePageSize - 1,
  };
}

/** Monta os metadados de paginação; sempre existe pelo menos uma página. */
export function buildPagination(
  total: number,
  window: PageWindow,
): PaginatedResult {
  return {
    total,
    page: window.page,
    pageSize: window.pageSize,
    totalPages: Math.max(Math.ceil(total / window.pageSize), 1),
  };
}

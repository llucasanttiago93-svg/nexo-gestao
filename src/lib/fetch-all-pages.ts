import { throwIfError } from "@/lib/database-error";

/** O Supabase devolve no máximo mil linhas por consulta. */
export const DATABASE_PAGE_SIZE = 1000;

type PageResult<T> = { data: T[] | null; error: { message: string; code?: string } | null };

/** Busca todas as linhas de uma consulta, de mil em mil. */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
  errorMessage: string,
): Promise<T[]> {
  const rows: T[] = [];

  for (let from = 0; ; from += DATABASE_PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + DATABASE_PAGE_SIZE - 1);
    throwIfError(error, errorMessage);
    rows.push(...(data ?? []));
    if (!data || data.length < DATABASE_PAGE_SIZE) return rows;
  }
}

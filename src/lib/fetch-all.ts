/**
 * O Supabase devolve no máximo 1.000 linhas por consulta, sem avisar que cortou.
 * Estas funções buscam tudo em partes, para listas e somas não saírem incompletas.
 */

export const PAGE_SIZE = 1000;
/** Ids por consulta em `.in(...)`: muitos ids deixam o endereço da consulta grande demais. */
export const IDS_PER_QUERY = 200;

interface PageResult<T, E> {
  data: T[] | null;
  error: E | null;
}

/**
 * Busca página por página até vir uma página incompleta.
 * A consulta precisa ter `.order(...)` estável (ex.: por id), senão linhas podem repetir ou faltar.
 * Devolve `{ data, error }` como o Supabase, para cada repository tratar o erro do seu jeito.
 */
export async function fetchAllPages<T, E>(
  page: (from: number, to: number) => PromiseLike<PageResult<T, E>>,
  pageSize = PAGE_SIZE,
): Promise<{ data: T[]; error: E | null }> {
  const all: T[] = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await page(from, from + pageSize - 1);
    if (error) return { data: all, error };
    const rows = data ?? [];
    all.push(...rows);
    if (rows.length < pageSize) return { data: all, error: null };
  }
}

/** Divide os ids em grupos, busca cada grupo (com todas as páginas) e junta tudo. */
export async function fetchByIds<T, E>(
  ids: string[],
  page: (chunk: string[], from: number, to: number) => PromiseLike<PageResult<T, E>>,
  idsPerQuery = IDS_PER_QUERY,
): Promise<{ data: T[]; error: E | null }> {
  const all: T[] = [];
  for (let start = 0; start < ids.length; start += idsPerQuery) {
    const chunk = ids.slice(start, start + idsPerQuery);
    const { data, error } = await fetchAllPages((from, to) => page(chunk, from, to));
    if (error) return { data: all, error };
    all.push(...data);
  }
  return { data: all, error: null };
}

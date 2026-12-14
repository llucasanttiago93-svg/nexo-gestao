/**
 * Monta o filtro `.or()` do PostgREST para "contém o texto" em várias colunas.
 * O valor vai entre aspas: assim vírgula, ponto e parênteses digitados não quebram o filtro.
 */
export function buildContainsFilter(columns: string[], term: string): string {
  const escaped = term.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return columns.map((column) => `${column}.ilike."%${escaped}%"`).join(",");
}

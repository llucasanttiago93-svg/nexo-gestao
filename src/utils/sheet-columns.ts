/** Cabeçalho de planilha sem acento, em minúsculas e sem espaços sobrando. */
export function normalizeHeader(header: string): string {
  return header.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Em qual coluna está cada campo, procurando pelos nomes aceitos (já normalizados). */
export function mapColumnsByAliases<Field extends string>(headers: string[], aliases: Record<Field, string[]>): Partial<Record<Field, number>> {
  const normalized = headers.map(normalizeHeader);
  const columns: Partial<Record<Field, number>> = {};
  for (const field of Object.keys(aliases) as Field[]) {
    const index = normalized.findIndex((header) => aliases[field].includes(header));
    if (index >= 0) columns[field] = index;
  }
  return columns;
}

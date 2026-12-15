import { normalizeText } from "@/utils/text-search";

/** Resultado da busca rápida (Ctrl+K). */
export interface SearchResult {
  kind: "page" | "product" | "customer" | "order";
  id: string;
  title: string;
  detail: string;
  to: string;
}

export const SEARCH_GROUP_LABELS: Record<SearchResult["kind"], string> = {
  page: "Telas",
  order: "Pedidos",
  customer: "Clientes",
  product: "Produtos",
};

/** Sem acento e minúsculo, para "notas fiscais" achar "Notas fiscais" e "configuracoes" achar "Configurações". */
export const normalizeSearch = normalizeText;

/** Telas do menu cujo nome contém o que foi digitado. */
export function matchPages(pages: { to: string; label: string }[], term: string, limit = 5): SearchResult[] {
  const wanted = normalizeSearch(term);
  if (!wanted) return [];
  return pages
    .filter((page) => normalizeSearch(page.label).includes(wanted))
    .slice(0, limit)
    .map((page) => ({ kind: "page", id: page.to, title: page.label, detail: "Abrir tela", to: page.to }));
}

/** Próximo item ao usar as setas (dá a volta no fim e no começo). */
export function moveSelection(current: number, total: number, step: 1 | -1): number {
  if (total === 0) return 0;
  return (current + step + total) % total;
}

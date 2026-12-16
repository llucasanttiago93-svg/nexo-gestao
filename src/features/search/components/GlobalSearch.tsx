import { Search } from "lucide-react";

import { SEARCH_GROUP_LABELS } from "@/features/search/search.rules";
import { useGlobalSearch } from "@/features/search/hooks/useGlobalSearch";

type GlobalSearchState = ReturnType<typeof useGlobalSearch>;

function ResultList({ search }: { search: GlobalSearchState }) {
  if (search.term.trim().length === 0) {
    return <p className="p-4 text-sm text-slate-500">Digite o nome de um produto, cliente, número do pedido ou de uma tela.</p>;
  }
  if (search.results.length === 0) {
    return <p className="p-4 text-sm text-slate-500">{search.isSearching ? "Procurando..." : "Nada encontrado. Confira a escrita ou tente outra palavra."}</p>;
  }
  return (
    <ul role="listbox" className="max-h-[60vh] overflow-y-auto py-2">
      {search.results.map((result, index) => {
        const header = result.kind !== search.results[index - 1]?.kind ? SEARCH_GROUP_LABELS[result.kind] : null;
        return (
          <li key={`${result.kind}-${result.id}`}>
            {header && <p className="px-4 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{header}</p>}
            <button type="button" role="option" aria-selected={index === search.selected}
              onMouseEnter={() => search.setSelected(index)} onClick={() => search.go(result)}
              className={`flex w-full flex-col px-4 py-2 text-left ${index === search.selected ? "bg-blue-50" : ""}`}>
              <span className="text-sm font-medium text-slate-900">{result.title}</span>
              <span className="text-xs text-slate-500">{result.detail}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Botão de busca no topo e a janela da busca rápida (Ctrl+K). */
export function GlobalSearch() {
  const search = useGlobalSearch();

  return (
    <>
      <button type="button" onClick={search.show} title="Buscar no sistema (Ctrl+K)"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--color-border)] px-3 text-sm text-[var(--color-text-secondary)] hover:bg-slate-50">
        <Search size={16} />
        <span className="hidden sm:inline lg:hidden xl:inline">Buscar</span>
        <kbd className="hidden rounded border border-slate-200 px-1 text-[10px] md:inline lg:hidden 2xl:inline">Ctrl K</kbd>
      </button>
      {search.open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 p-4 pt-[10vh]" onClick={search.close}>
          <div role="dialog" aria-label="Busca rápida" className="w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center gap-2 border-b border-slate-100 px-4">
              <Search size={18} className="text-slate-400" />
              <input autoFocus value={search.term} onChange={(event) => search.setTerm(event.target.value)} onKeyDown={search.onKeyDown}
                placeholder="Buscar produto, cliente, pedido ou tela..." className="h-12 flex-1 text-sm outline-none" />
              <kbd className="rounded border border-slate-200 px-1.5 text-[10px] text-slate-500">Esc</kbd>
            </div>
            <ResultList search={search} />
          </div>
        </div>
      )}
    </>
  );
}

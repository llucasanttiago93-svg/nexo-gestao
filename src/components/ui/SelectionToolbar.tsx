import { Search } from "lucide-react";

interface SelectionToolbarProps {
  search: string;
  onSearch: (value: string) => void;
  placeholder: string;
  selectedCount: number;
  totalCount: number;
  /** Marca ou desmarca o que está aparecendo na busca. */
  onSelectShown: (selected: boolean) => void;
}

/** Busca + "Marcar todos" / "Desmarcar todos" + quantos estão marcados. */
export function SelectionToolbar(props: SelectionToolbarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input value={props.search} onChange={(event) => props.onSearch(event.target.value)} placeholder={props.placeholder}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm" />
      </div>
      <div className="flex items-center gap-2 text-sm">
        <button type="button" onClick={() => props.onSelectShown(true)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 font-medium hover:bg-slate-50">Marcar todos</button>
        <button type="button" onClick={() => props.onSelectShown(false)} className="h-10 rounded-lg border border-slate-200 bg-white px-3 font-medium hover:bg-slate-50">Desmarcar todos</button>
        <span className="whitespace-nowrap text-slate-600"><strong>{props.selectedCount}</strong> de {props.totalCount} marcados</span>
      </div>
    </div>
  );
}

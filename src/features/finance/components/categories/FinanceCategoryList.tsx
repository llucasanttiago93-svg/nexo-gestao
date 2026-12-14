import { Check, Pencil, Trash2, X } from "lucide-react";

import type { FinanceCategory } from "@/features/finance/finance.types";
import type { useFinanceCategoryManager } from "@/features/finance/hooks/useFinanceCategoryManager";

type Manager = ReturnType<typeof useFinanceCategoryManager>;

const ICON = "rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800";

function CategoryRow({ category, manager }: { category: FinanceCategory; manager: Manager }) {
  const isEditing = manager.editing?.id === category.id;
  if (isEditing) {
    return (
      <li className="flex items-center gap-1 py-1.5">
        <input autoFocus aria-label="Novo nome" value={manager.editing?.name ?? ""}
          onChange={(e) => manager.setEditingName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") manager.saveEdit(category); if (e.key === "Escape") manager.cancelEdit(); }}
          className="min-w-0 flex-1 rounded border border-[var(--color-border)] px-2 py-1 text-sm" />
        <button type="button" title="Salvar nome" className={ICON} onClick={() => manager.saveEdit(category)}><Check size={16} /></button>
        <button type="button" title="Cancelar" className={ICON} onClick={manager.cancelEdit}><X size={16} /></button>
      </li>
    );
  }
  return (
    <li className="flex items-center gap-1 py-1.5 text-sm">
      <span className="flex-1">{category.name}</span>
      <button type="button" title="Renomear" className={ICON} onClick={() => manager.startEdit(category)}><Pencil size={15} /></button>
      <button type="button" title="Remover" className={ICON} onClick={() => manager.remove(category)}><Trash2 size={15} /></button>
    </li>
  );
}

/** Uma coluna (entradas ou saídas) da lista de categorias. */
export function FinanceCategoryList({ title, categories, manager }: { title: string; categories: FinanceCategory[]; manager: Manager }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-700">{title}</h3>
      {categories.length === 0
        ? <p className="mt-2 text-sm text-gray-500">Nenhuma ainda. Crie a primeira abaixo.</p>
        : <ul className="mt-1 divide-y divide-gray-100">{categories.map((c) => <CategoryRow key={c.id} category={c} manager={manager} />)}</ul>}
    </div>
  );
}

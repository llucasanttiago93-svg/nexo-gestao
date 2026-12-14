import { FinanceCategoryList } from "@/features/finance/components/categories/FinanceCategoryList";
import { FINANCE_CATEGORY_TYPE_LABELS, groupFinanceCategories } from "@/features/finance/finance.categories.rules";
import { useFinanceCategoryManager } from "@/features/finance/hooks/useFinanceCategoryManager";

import type { FinanceCategory, FinanceCategoryType } from "@/features/finance/finance.types";

const FIELD = "rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm";

/** Categorias de entradas e saídas: organizam as contas e os relatórios (ex.: Aluguel, Fornecedores). */
export function FinanceCategoriesSection({ categories }: { categories: FinanceCategory[] }) {
  const manager = useFinanceCategoryManager();
  const groups = groupFinanceCategories(categories);

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Categorias de entradas e saídas</h2>
      <p className="mt-1 text-sm text-gray-500">
        Servem para separar o dinheiro por assunto (ex.: Aluguel, Energia, Vendas) e ver nos relatórios para onde ele vai.
      </p>
      <div className="mt-4 grid gap-6 sm:grid-cols-2">
        <FinanceCategoryList title="Saídas (despesas)" categories={groups.expense} manager={manager} />
        <FinanceCategoryList title="Entradas (receitas)" categories={groups.income} manager={manager} />
      </div>
      <form className="mt-5 flex flex-col gap-2 border-t border-gray-100 pt-4 sm:flex-row"
        onSubmit={(event) => { event.preventDefault(); manager.add(); }}>
        <input aria-label="Nome da nova categoria" placeholder="Nova categoria, ex.: Internet" value={manager.name}
          onChange={(e) => manager.setName(e.target.value)} className={`${FIELD} flex-1`} />
        <select aria-label="Tipo" value={manager.type} className={FIELD}
          onChange={(e) => manager.setType(e.target.value as FinanceCategoryType)}>
          {(Object.keys(FINANCE_CATEGORY_TYPE_LABELS) as FinanceCategoryType[]).map((key) => (
            <option key={key} value={key}>{FINANCE_CATEGORY_TYPE_LABELS[key]}</option>
          ))}
        </select>
        <button type="submit" disabled={manager.isAdding}
          className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
          {manager.isAdding ? "Criando..." : "Criar categoria"}
        </button>
      </form>
      {manager.error && <p role="alert" className="mt-2 text-sm text-red-700">{manager.error}</p>}
    </section>
  );
}

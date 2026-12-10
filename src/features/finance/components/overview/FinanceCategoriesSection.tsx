import type { FinanceCategory } from "@/features/finance/finance.types";

export function FinanceCategoriesSection({ categories }: { categories: FinanceCategory[] }) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Categorias financeiras</h2>
          <p className="mt-1 text-sm text-gray-500">
            Categorias disponíveis para organizar receitas e despesas.
          </p>
        </div>

        <span className="text-sm font-medium text-gray-500">
          {categories.length} {categories.length === 1 ? "categoria" : "categorias"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {categories.map((category) => (
          <span
            key={category.id}
            className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700"
          >
            {category.name}
          </span>
        ))}
      </div>
    </section>
  );
}

import { Filter, X } from "lucide-react";

import { useProductCategoryOptions } from "@/features/categories/hooks/categories.queries";
import { NO_CATEGORY } from "@/features/products/products.constants";

import type { ProductStockFilter } from "@/features/products/products.types";

interface ProductFiltersProps {
  categoryId: string;
  status: "all" | "active" | "inactive";
  stock: ProductStockFilter;
  onStockChange: (stock: ProductStockFilter) => void;
  onCategoryChange: (categoryId: string) => void;
  onStatusChange: (status: "all" | "active" | "inactive") => void;
  onClear: () => void;
}

export function ProductFilters({
  categoryId,
  status,
  stock,
  onStockChange,
  onCategoryChange,
  onStatusChange,
  onClear,
}: ProductFiltersProps) {
  const { options, isLoading: isLoadingCategories } = useProductCategoryOptions();

  const hasFilters = categoryId !== "" || status !== "active" || stock !== "all";

  return (
    <div className="flex flex-col gap-3 border-t border-[var(--color-border-light)] pt-3 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)]">
        <Filter size={16} />
        <span>Filtros</span>
      </div>

      <select
        aria-label="Categoria"
        value={categoryId}
        onChange={(event) =>
          onCategoryChange(event.target.value)
        }
        disabled={isLoadingCategories}
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-[var(--color-text-muted)] sm:w-56"
      >
        <option value="">
          {isLoadingCategories
            ? "Carregando categorias..."
            : "Todas as categorias"}
        </option>

        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}

        <option value={NO_CATEGORY}>Sem categoria</option>
      </select>

      <select
        aria-label="Situação"
        value={status}
        onChange={(event) =>
          onStatusChange(
            event.target.value as
              | "all"
              | "active"
              | "inactive",
          )
        }
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-blue-100 sm:w-36"
      >
        <option value="all">Todos os status</option>
        <option value="active">Ativos</option>
        <option value="inactive">Inativos</option>
      </select>

      <select
        aria-label="Estoque"
        value={stock}
        onChange={(event) => onStockChange(event.target.value as ProductStockFilter)}
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-blue-100 sm:w-60"
      >
        <option value="all">Qualquer estoque</option>
        <option value="low">Estoque baixo (no mínimo ou zerado)</option>
        <option value="out">Sem estoque</option>
      </select>

      {hasFilters && (
        <button
          type="button"
          onClick={onClear}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-slate-100 hover:text-[var(--color-text-primary)]"
        >
          <X size={16} />
          Limpar filtros
        </button>
      )}
    </div>
  );
}
import { Plus } from "lucide-react";
import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";

import { CategoryFormModal } from "@/features/categories/components/CategoryFormModal";
import { useProductCategoryOptions } from "@/features/categories/hooks/categories.queries";
import { ProductField } from "@/features/products/components/product-form/ProductField";
import { productInputClass } from "@/features/products/components/product-form/product-field.styles";

interface CategorySelectProps {
  registration: UseFormRegisterReturn;
  error?: string;
  /** Categoria criada aqui mesmo: já fica escolhida. */
  onCreated: (categoryId: string) => void;
}

/** Categoria do produto (opcional), com botão para criar uma nova sem sair do cadastro. */
export function CategorySelect({ registration, error, onCreated }: CategorySelectProps) {
  const { options, isLoading, isError } = useProductCategoryOptions();
  const [creating, setCreating] = useState(false);

  return (
    <ProductField
      label="Categoria (opcional)"
      hint={options.length === 0 && !isLoading ? "Nenhuma categoria cadastrada. Clique em \"Nova categoria\" para criar." : "Agrupa os produtos na lista e nos relatórios."}
      error={error}
    >
      <div className="flex gap-2">
        <select
          {...registration}
          disabled={isLoading}
          className={`${productInputClass(Boolean(error))} min-w-0 flex-1 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-[var(--color-text-muted)]`}
        >
          <option value="">{isLoading ? "Carregando categorias..." : "Sem categoria"}</option>
          {options.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nova categoria
        </button>
      </div>

      {isError && <p className="mt-1.5 text-xs text-red-600">Não foi possível carregar as categorias. Você pode salvar o produto sem categoria.</p>}

      <CategoryFormModal
        open={creating}
        onClose={() => setCreating(false)}
        onSaved={(created) => created && onCreated(created.id)}
      />
    </ProductField>
  );
}

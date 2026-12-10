import type { UseFormRegisterReturn } from "react-hook-form";

import { useProductCategoriesQuery } from "@/features/categories/hooks/categories.queries";
import { ProductField } from "@/features/products/components/product-form/ProductField";
import { productInputClass } from "@/features/products/components/product-form/product-field.styles";

interface CategorySelectProps {
  registration: UseFormRegisterReturn;
  error?: string;
}

export function CategorySelect({ registration, error }: CategorySelectProps) {
  const {
    data: categories = [],
    isLoading,
    isError,
  } = useProductCategoriesQuery();

  return (
    <ProductField label="Categoria" error={error}>
      <select
        {...registration}
        disabled={isLoading}
        className={`${productInputClass(Boolean(error))} disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-[var(--color-text-muted)]`}
      >
        <option value="">
          {isLoading ? "Carregando categorias..." : "Selecione uma categoria"}
        </option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      {isError && (
        <p className="mt-1.5 text-xs text-red-600">
          Não foi possível carregar as categorias.
        </p>
      )}
    </ProductField>
  );
}

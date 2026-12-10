import { CategorySelect } from "@/features/products/components/product-form/CategorySelect";
import { NumberField } from "@/features/products/components/product-form/NumberField";
import { ProductField } from "@/features/products/components/product-form/ProductField";
import { productInputClass } from "@/features/products/components/product-form/product-field.styles";
import { ProductFormActions } from "@/features/products/components/product-form/ProductFormActions";
import { useProductForm } from "@/features/products/components/product-form/useProductForm";

import type { ProductFormData } from "@/features/products/products.schema";

interface ProductFormProps {
  onSubmit: (data: ProductFormData) => void;
  onCancel: () => void;
  defaultValues?: Partial<ProductFormData>;
  submitLabel?: string;
  isSubmitting?: boolean;
  /** Produto com variações: o estoque é a soma delas e não se edita aqui. */
  lockStock?: boolean;
}

export function ProductForm({
  onSubmit,
  onCancel,
  defaultValues,
  submitLabel = "Salvar produto",
  isSubmitting = false,
  lockStock = false,
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useProductForm(defaultValues);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-6">
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">
            Informações do produto
          </h2>

          <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
            Informe os dados principais do produto.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <ProductField label="Nome do produto" error={errors.name?.message}>
            <input
              {...register("name")}
              type="text"
              placeholder="Ex.: Kit Shampoo Premium"
              className={productInputClass(Boolean(errors.name))}
            />
          </ProductField>

          <ProductField label="SKU" error={errors.sku?.message}>
            <input
              {...register("sku")}
              type="text"
              placeholder="Ex.: SHP-001"
              className={productInputClass(Boolean(errors.sku))}
            />
          </ProductField>

          <CategorySelect
            registration={register("categoryId")}
            error={errors.categoryId?.message}
          />

          <NumberField name="price" label="Preço" currency register={register} errors={errors} />
          <NumberField name="costPrice" label="Preço de custo" currency register={register} errors={errors} />
          <NumberField
            name="stock"
            label={lockStock ? "Estoque (soma das variações)" : "Estoque"}
            register={register}
            errors={errors}
            disabled={lockStock}
          />
          <NumberField name="minStock" label="Estoque mínimo" register={register} errors={errors} />

          <ProductField label="Status" error={errors.status?.message}>
            <select
              {...register("status")}
              className={productInputClass(Boolean(errors.status))}
            >
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
            </select>
          </ProductField>
        </div>
      </section>

      <ProductFormActions
        submitLabel={submitLabel}
        isSubmitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}

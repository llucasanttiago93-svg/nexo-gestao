import { CategorySelect } from "@/features/products/components/product-form/CategorySelect";
import { MarginHint } from "@/features/products/components/product-form/MarginHint";
import { NumberField } from "@/features/products/components/product-form/NumberField";
import { ProductFiscalSection } from "@/features/products/components/product-form/ProductFiscalSection";
import { ProductShippingSection } from "@/features/products/components/product-form/ProductShippingSection";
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
  /** Na edição o estoque não se altera aqui: é a soma das variações ou muda pelo ajuste de estoque. */
  lockStock?: boolean;
  /** Texto do rótulo do estoque quando travado. */
  stockLabel?: string;
  /** Edição: só deixa salvar quando algum campo mudou. */
  requireChanges?: boolean;
}

export function ProductForm({
  onSubmit,
  onCancel,
  defaultValues,
  submitLabel = "Salvar produto",
  isSubmitting = false,
  lockStock = false,
  stockLabel = "Estoque",
  requireChanges = false,
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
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

          <ProductField
            label="Código interno (SKU) (opcional)"
            hint="Código que você usa para achar o produto. Não pode repetir. Em branco, o sistema cria um."
            error={errors.sku?.message}
          >
            <input
              {...register("sku")}
              type="text"
              placeholder="Ex.: SHP-001 (ou deixe em branco)"
              className={productInputClass(Boolean(errors.sku))}
            />
          </ProductField>

          <ProductField
            label="Código de barras (opcional)"
            hint="Os números embaixo das barras da etiqueta. Com ele, o leitor acha o produto no caixa."
            error={errors.barcode?.message}
          >
            <input
              {...register("barcode")}
              inputMode="numeric"
              placeholder="Ex.: 7891000315507"
              className={productInputClass(Boolean(errors.barcode))}
            />
          </ProductField>

          <CategorySelect control={control} />

          <NumberField name="price" label="Preço de venda" currency register={register} errors={errors} hint="Quanto o cliente paga." />
          <NumberField
            name="costPrice"
            label="Preço de custo"
            currency
            register={register}
            errors={errors}
            hint="Quanto você paga ao fornecedor. Usado para calcular o lucro."
          />
          <MarginHint control={control} />
          <NumberField
            name="stock"
            label={lockStock ? stockLabel : "Estoque"}
            register={register}
            errors={errors}
            disabled={lockStock}
          />
          <NumberField
            name="minStock"
            label="Estoque mínimo"
            register={register}
            errors={errors}
            hint="O painel avisa quando o estoque chegar nesse número."
          />

          <ProductField
            label="Situação"
            hint="Produto inativo não aparece para venda."
            error={errors.status?.message}
          >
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

      <ProductShippingSection register={register} errors={errors} />

      <ProductFiscalSection register={register} errors={errors} />

      <ProductFormActions
        hasChanges={!requireChanges || isDirty}
        submitLabel={submitLabel}
        isSubmitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}

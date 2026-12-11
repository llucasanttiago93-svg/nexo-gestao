import { ProductField } from "@/features/products/components/product-form/ProductField";
import { productInputClass } from "@/features/products/components/product-form/product-field.styles";
import { PRODUCT_ORIGINS, PRODUCT_UNITS } from "@/features/products/products.constants";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { ProductFormData } from "@/features/products/products.schema";

interface ProductFiscalSectionProps {
  register: UseFormRegister<ProductFormData>;
  errors: FieldErrors<ProductFormData>;
}

/** Dados que a nota fiscal pede. Podem ficar em branco até você começar a emitir notas. */
export function ProductFiscalSection({ register, errors }: ProductFiscalSectionProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Dados para nota fiscal</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
          Necessários para emitir nota deste produto. Se ainda não emite nota, pode deixar em branco. Na dúvida, peça
          ao seu contador ou copie da nota de compra do fornecedor.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <ProductField
          label="NCM (classificação fiscal)"
          hint="Código de 8 números que diz o tipo do produto. Vem na nota do fornecedor."
          error={errors.ncm?.message}
        >
          <input
            {...register("ncm")}
            inputMode="numeric"
            placeholder="Ex.: 6109.10.00"
            className={productInputClass(Boolean(errors.ncm))}
          />
        </ProductField>

        <ProductField label="Unidade de venda" hint="Como o produto é vendido." error={errors.unit?.message}>
          <select {...register("unit")} className={productInputClass(Boolean(errors.unit))}>
            {PRODUCT_UNITS.map((unit) => (
              <option key={unit.value} value={unit.value}>
                {unit.label}
              </option>
            ))}
          </select>
        </ProductField>

        <ProductField
          label="Origem da mercadoria"
          hint="Se o produto é nacional ou importado. A maioria é 0: Nacional."
          error={errors.origin?.message}
        >
          <select {...register("origin", { valueAsNumber: true })} className={productInputClass(Boolean(errors.origin))}>
            {PRODUCT_ORIGINS.map((origin) => (
              <option key={origin.value} value={origin.value}>
                {origin.label}
              </option>
            ))}
          </select>
        </ProductField>

        <ProductField
          label="CEST (opcional)"
          hint="Só para produtos com substituição tributária. Se não sabe, deixe em branco."
          error={errors.cest?.message}
        >
          <input
            {...register("cest")}
            inputMode="numeric"
            placeholder="Ex.: 28.038.00"
            className={productInputClass(Boolean(errors.cest))}
          />
        </ProductField>

        <label className="flex items-start gap-3 rounded-lg border border-[var(--color-border)] p-3 md:col-span-2">
          <input type="checkbox" {...register("icmsSt")} className="mt-1 h-4 w-4" />
          <span className="text-sm">
            <span className="font-medium text-[var(--color-text-primary)]">ICMS já pago antes (substituição tributária)</span>
            <span className="mt-0.5 block text-[var(--color-text-secondary)]">
              Marque se o fornecedor já recolheu o ICMS deste produto. Aparece na nota do fornecedor como CST 60, CSOSN 500
              ou "ICMS ST". Na dúvida, pergunte ao seu contador.
            </span>
          </span>
        </label>
      </div>
    </section>
  );
}

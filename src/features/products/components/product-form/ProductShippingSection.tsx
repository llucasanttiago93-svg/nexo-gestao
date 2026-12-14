import { ProductField } from "@/features/products/components/product-form/ProductField";
import { productInputClass } from "@/features/products/components/product-form/product-field.styles";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { ProductFormData } from "@/features/products/products.schema";

type SizeField = "weightKg" | "widthCm" | "heightCm" | "lengthCm";

const SIZE_FIELDS: { name: SizeField; label: string; step: string }[] = [
  { name: "weightKg", label: "Peso (kg)", step: "0.001" },
  { name: "widthCm", label: "Largura (cm)", step: "0.1" },
  { name: "heightCm", label: "Altura (cm)", step: "0.1" },
  { name: "lengthCm", label: "Comprimento (cm)", step: "0.1" },
];

interface ProductShippingSectionProps {
  register: UseFormRegister<ProductFormData>;
  errors: FieldErrors<ProductFormData>;
}

/** Marca, peso e medidas: o que os Correios e os marketplaces pedem para calcular o frete. */
export function ProductShippingSection({ register, errors }: ProductShippingSectionProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Envio e marketplaces</h2>
        <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
          Peso e medidas do produto já embalado, para calcular o frete. Se só vende na loja, pode deixar em zero.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
        <div className="col-span-2 md:col-span-4">
          <ProductField label="Marca (opcional)" error={errors.brand?.message}>
            <input {...register("brand")} placeholder="Ex.: Natura" className={productInputClass(Boolean(errors.brand))} />
          </ProductField>
        </div>
        {SIZE_FIELDS.map((field) => (
          <ProductField key={field.name} label={field.label} error={errors[field.name]?.message}>
            <input
              {...register(field.name, { valueAsNumber: true })}
              type="number"
              min="0"
              step={field.step}
              inputMode="decimal"
              onFocus={(event) => event.currentTarget.value === "0" && event.currentTarget.select()}
              className={productInputClass(Boolean(errors[field.name]))}
            />
          </ProductField>
        ))}
      </div>
    </section>
  );
}

import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { ProductField } from "@/features/products/components/product-form/ProductField";
import { productInputClass } from "@/features/products/components/product-form/product-field.styles";

import type { ProductFormData } from "@/features/products/products.schema";

type NumericField = "price" | "costPrice" | "stock" | "minStock";

interface NumberFieldProps {
  name: NumericField;
  label: string;
  register: UseFormRegister<ProductFormData>;
  errors: FieldErrors<ProductFormData>;
  /** Valores monetários mostram "R$" e aceitam centavos. */
  currency?: boolean;
  hint?: string;
  /** Campo só de leitura (ex.: estoque calculado pelas variações). */
  disabled?: boolean;
}

/** Campo numérico que seleciona o "0" ao receber foco, para facilitar a digitação. */
export function NumberField({
  name,
  label,
  register,
  errors,
  currency = false,
  disabled = false,
  hint,
}: NumberFieldProps) {
  const error = errors[name]?.message;

  const input = (
    <input
      {...register(name, { valueAsNumber: true })}
      onFocus={(event) => {
        if (event.currentTarget.value === "0") {
          event.currentTarget.select();
        }
      }}
      type="number"
      readOnly={disabled}
      tabIndex={disabled ? -1 : undefined}
      min="0"
      step={currency ? "0.01" : "1"}
      placeholder={currency ? "0,00" : "0"}
      className={`${productInputClass(Boolean(error))}${currency ? " pl-10" : ""}${disabled ? " bg-slate-50 text-slate-500" : ""}`}
    />
  );

  return (
    <ProductField label={label} error={error} hint={hint}>
      {currency ? (
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--color-text-secondary)]">
            R$
          </span>
          {input}
        </div>
      ) : (
        input
      )}
    </ProductField>
  );
}

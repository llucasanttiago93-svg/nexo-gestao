import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { TextField } from "@/components/ui/TextField";

import type { SupplierField } from "@/features/suppliers/components/supplier-form/supplier-form.fields";
import type { SupplierInput } from "@/features/suppliers/suppliers.types";

interface SupplierFieldsGridProps {
  fields: SupplierField[];
  register: UseFormRegister<SupplierInput>;
  errors: FieldErrors<SupplierInput>;
  className: string;
}

export function SupplierFieldsGrid({
  fields,
  register,
  errors,
  className,
}: SupplierFieldsGridProps) {
  return (
    <div className={`grid gap-5 ${className}`}>
      {fields.map(({ name, ...fieldProps }) => (
        <TextField
          key={name}
          id={name}
          {...fieldProps}
          {...register(name)}
          error={errors[name]?.message}
        />
      ))}
    </div>
  );
}

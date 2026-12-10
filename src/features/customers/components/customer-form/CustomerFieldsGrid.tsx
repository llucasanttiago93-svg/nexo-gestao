import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { TextField } from "@/components/ui/TextField";

import type { CustomerField } from "@/features/customers/components/customer-form/customer-form.fields";
import type { CustomerInput } from "@/features/customers/customers.types";

interface CustomerFieldsGridProps {
  fields: CustomerField[];
  register: UseFormRegister<CustomerInput>;
  errors: FieldErrors<CustomerInput>;
  className: string;
}

export function CustomerFieldsGrid({
  fields,
  register,
  errors,
  className,
}: CustomerFieldsGridProps) {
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

import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { FormSection } from "@/components/ui/FormSection";
import { TextField } from "@/components/ui/TextField";

import type { CustomerInput } from "@/features/customers/customers.types";

interface CustomerCreditSectionProps {
  register: UseFormRegister<CustomerInput>;
  errors: FieldErrors<CustomerInput>;
}

/** Limite de fiado: quanto o cliente pode ficar devendo nas vendas para pagar depois. */
export function CustomerCreditSection({ register, errors }: CustomerCreditSectionProps) {
  return (
    <FormSection
      title="Fiado (vender para pagar depois)"
      description="Quanto este cliente pode ficar devendo somando todas as compras em aberto. O PDV avisa e não deixa passar do limite. Deixe vazio para não ter limite."
    >
      <div className="max-w-xs">
        <TextField
          id="creditLimit"
          label="Limite de fiado (R$)"
          placeholder="Ex.: 500,00"
          inputMode="decimal"
          {...register("creditLimit")}
          error={errors.creditLimit?.message}
        />
      </div>
    </FormSection>
  );
}

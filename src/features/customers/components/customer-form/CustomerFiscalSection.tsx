import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { FormSection } from "@/components/ui/FormSection";
import { TextField } from "@/components/ui/TextField";
import { CUSTOMER_IE_STATUS_OPTIONS } from "@/features/customers/customers.constants";

import type { CustomerIeStatus, CustomerInput } from "@/features/customers/customers.types";

interface CustomerFiscalSectionProps {
  register: UseFormRegister<CustomerInput>;
  errors: FieldErrors<CustomerInput>;
  ieStatus: CustomerIeStatus;
}

const SELECT_CLASS =
  "h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10";

/** Dados que a nota fiscal pede do cliente. */
export function CustomerFiscalSection({ register, errors, ieStatus }: CustomerFiscalSectionProps) {
  return (
    <FormSection
      title="Dados para nota fiscal"
      description="Na dúvida, deixe como não contribuinte: é o caso de quase todo consumidor e pequena empresa sem inscrição estadual."
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="ieStatus" className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]">
            Situação do cliente no ICMS
          </label>
          <select id="ieStatus" {...register("ieStatus")} className={SELECT_CLASS}>
            {CUSTOMER_IE_STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {ieStatus === "contributor" && (
          <TextField
            id="stateRegistration"
            label="Inscrição estadual *"
            placeholder="Só números"
            {...register("stateRegistration")}
            error={errors.stateRegistration?.message}
          />
        )}
      </div>
    </FormSection>
  );
}

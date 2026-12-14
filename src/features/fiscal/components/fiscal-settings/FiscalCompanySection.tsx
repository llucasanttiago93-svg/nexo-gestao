import Input from "@/components/ui/Input";
import { LABEL_CLASS, SELECT_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { TAX_REGIMES } from "@/features/fiscal/fiscal.constants";

import type { UseFormReturn } from "react-hook-form";
import type { FiscalSettingsFormData } from "@/features/fiscal/fiscal.schema";
import type { TaxRegime } from "@/features/fiscal/fiscal.types";

interface FiscalCompanySectionProps {
  form: UseFormReturn<FiscalSettingsFormData>;
  regime: TaxRegime | undefined;
}

/** Regime e inscrições da empresa. */
export function FiscalCompanySection({ form, regime }: FiscalCompanySectionProps) {
  const { register, formState } = form;
  const { errors } = formState;
  const hint = TAX_REGIMES.find((option) => option.value === regime)?.hint;

  return (
    <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="taxRegime" className={LABEL_CLASS}>
            Regime tributário
          </label>
          <select id="taxRegime" {...register("taxRegime")} className={SELECT_CLASS}>
            {TAX_REGIMES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {hint && <p className="mt-1.5 text-xs text-gray-500">{hint} Na dúvida, pergunte ao seu contador.</p>}
        </div>

        <Input
          id="legalName"
          label="Razão social *"
          helperText="O nome oficial que está no cartão do CNPJ."
          {...register("legalName")}
          error={errors.legalName?.message}
        />
        <Input
          id="stateRegistration"
          label="Inscrição estadual (IE) *"
          helperText="Número de cadastro da empresa no estado (Sefaz). Está na consulta do CNPJ ou com o contador."
          {...register("stateRegistration")}
          error={errors.stateRegistration?.message}
        />
        <Input
          id="municipalRegistration"
          label="Inscrição municipal (opcional)"
          helperText="Cadastro na prefeitura. Pode deixar vazio."
          {...register("municipalRegistration")}
          error={errors.municipalRegistration?.message}
        />
        <Input
          id="cnae"
          label="CNAE principal (opcional)"
          placeholder="Só números"
          helperText="Código da atividade da empresa. Está no cartão do CNPJ."
          {...register("cnae")}
        />
    </div>
  );
}

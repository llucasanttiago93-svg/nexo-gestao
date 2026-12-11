import Input from "@/components/ui/Input";
import { FiscalSectionTitle } from "@/features/fiscal/components/fiscal-settings/FiscalSectionTitle";
import { LABEL_CLASS, SECTION_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";
import { usesNormalIcms } from "@/features/fiscal/fiscal.constants";
import { optionalNumber } from "@/features/fiscal/hooks/useFiscalSettingsForm";

import type { UseFormReturn } from "react-hook-form";
import type { FiscalSettingsFormData } from "@/features/fiscal/fiscal.schema";
import type { TaxRegime } from "@/features/fiscal/fiscal.types";

interface FiscalTaxSectionProps {
  form: UseFormReturn<FiscalSettingsFormData>;
  regime: TaxRegime | undefined;
}

/** Alíquotas: no Simples só o crédito opcional; no regime normal, ICMS, PIS e COFINS. */
export function FiscalTaxSection({ form, regime }: FiscalTaxSectionProps) {
  const { register, formState } = form;
  const { errors } = formState;
  const normal = regime ? usesNormalIcms(regime) : false;
  const contributions = regime === "presumido" || regime === "real";

  return (
    <section className={SECTION_CLASS}>
      <FiscalSectionTitle
        title="Impostos"
        description="O Nexo calcula os impostos da nota com estes números. Confirme com o seu contador."
      />

      <div className="grid gap-5 md:grid-cols-3">
        {normal ? (
          <Input
            id="icmsRate"
            type="number"
            step="0.01"
            label="ICMS dentro do estado (%)"
            helperText="Ex.: 18 em SP e MG, 20 no RJ."
            {...register("icmsRate", { valueAsNumber: true })}
            error={errors.icmsRate?.message}
          />
        ) : (
          <Input
            id="simplesCreditRate"
            type="number"
            step="0.01"
            label="Crédito de ICMS do Simples (%)"
            helperText="Opcional. Só para vender a empresas com IE. Se não sabe, deixe 0."
            {...register("simplesCreditRate", { valueAsNumber: true })}
            error={errors.simplesCreditRate?.message}
          />
        )}

        {contributions && (
          <>
            <Input
              id="pisRate"
              type="number"
              step="0.01"
              label="PIS (%)"
              helperText="Vazio = padrão do regime."
              {...register("pisRate", { setValueAs: optionalNumber })}
              error={errors.pisRate?.message}
            />
            <Input
              id="cofinsRate"
              type="number"
              step="0.01"
              label="COFINS (%)"
              helperText="Vazio = padrão do regime."
              {...register("cofinsRate", { setValueAs: optionalNumber })}
              error={errors.cofinsRate?.message}
            />
          </>
        )}
      </div>

      <div>
        <label htmlFor="additionalInfo" className={LABEL_CLASS}>
          Texto fixo no fim da nota (opcional)
        </label>
        <textarea id="additionalInfo" rows={3} {...register("additionalInfo")} className="w-full rounded-lg border border-gray-300 p-3 text-sm" />
      </div>
    </section>
  );
}

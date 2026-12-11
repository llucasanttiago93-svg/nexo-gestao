import Input from "@/components/ui/Input";
import { FiscalSectionTitle } from "@/features/fiscal/components/fiscal-settings/FiscalSectionTitle";
import { SECTION_CLASS } from "@/features/fiscal/components/fiscal-settings/fiscal-settings.styles";

import type { UseFormReturn } from "react-hook-form";
import type { FiscalSettingsFormData } from "@/features/fiscal/fiscal.schema";
import type { FiscalEnvironment } from "@/features/fiscal/fiscal.types";

interface FiscalNumberingSectionProps {
  form: UseFormReturn<FiscalSettingsFormData>;
  environment: FiscalEnvironment | undefined;
}

const ENVIRONMENTS: { value: FiscalEnvironment; label: string; hint: string }[] = [
  { value: "homologation", label: "Teste", hint: "Notas sem valor fiscal. Use para treinar e conferir. Na Dotcompany, cada nota de teste autorizada também gasta R$ 0,04." },
  { value: "production", label: "Notas de verdade", hint: "Notas válidas, cobradas pelo provedor. Só mude depois de testar." },
];

/** Ambiente (teste ou de verdade), série e próximo número. */
export function FiscalNumberingSection({ form, environment }: FiscalNumberingSectionProps) {
  const { register, formState } = form;
  const { errors } = formState;
  const number = { valueAsNumber: true } as const;

  return (
    <section className={SECTION_CLASS}>
      <FiscalSectionTitle
        title="Ambiente e numeração"
        description="Se você já emitia notas em outro sistema (ex.: Bling), use a mesma série e continue do número seguinte ao da última nota. Ex.: última foi 1048, coloque 1049."
      />

      <fieldset className="grid gap-2 sm:grid-cols-2">
        {ENVIRONMENTS.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer rounded-lg border p-3 text-sm ${environment === option.value ? "border-[var(--color-primary)] bg-blue-50" : "border-[var(--color-border)]"}`}
          >
            <input type="radio" value={option.value} {...register("environment")} className="mr-2" />
            <span className="font-medium">{option.label}</span>
            <span className="mt-0.5 block text-xs text-[var(--color-text-secondary)]">{option.hint}</span>
          </label>
        ))}
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Input id="nfeSeries" type="number" label="Série da NF-e" {...register("nfeSeries", number)} error={errors.nfeSeries?.message} />
        <Input
          id="nfeNextNumber"
          type="number"
          label="Próxima NF-e (de verdade)"
          {...register("nfeNextNumber", number)}
          error={errors.nfeNextNumber?.message}
        />
        <Input id="nfceSeries" type="number" label="Série da NFC-e" {...register("nfceSeries", number)} error={errors.nfceSeries?.message} />
        <Input
          id="nfceNextNumber"
          type="number"
          label="Próxima NFC-e (de verdade)"
          {...register("nfceNextNumber", number)}
          error={errors.nfceNextNumber?.message}
        />
      </div>

      <p className="text-xs leading-5 text-gray-500">
        As notas de teste têm numeração própria e não gastam esses números. O Nexo avisa o provedor do próximo número, e
        ele só deixa a numeração avançar, nunca voltar (a SEFAZ recusaria número repetido).
      </p>
    </section>
  );
}

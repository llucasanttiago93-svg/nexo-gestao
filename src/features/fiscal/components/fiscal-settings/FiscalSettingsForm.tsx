import { Save } from "lucide-react";

import Button from "@/components/ui/Button";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { FiscalCompanySection } from "@/features/fiscal/components/fiscal-settings/FiscalCompanySection";
import { FiscalNumberingSection } from "@/features/fiscal/components/fiscal-settings/FiscalNumberingSection";
import { FiscalTaxSection } from "@/features/fiscal/components/fiscal-settings/FiscalTaxSection";
import { useFiscalSettingsForm } from "@/features/fiscal/hooks/useFiscalSettingsForm";
import { getErrorMessage } from "@/utils/errors";

interface FiscalSettingsFormProps {
  /** "data": regime, inscrições e impostos (etapa 2). "numbering": ambiente e numeração (etapa 5). */
  part: "data" | "numbering";
  submitLabel: string;
  onSaved?: () => void;
}

/** Parte da configuração fiscal; cada etapa salva a sua. */
export function FiscalSettingsForm({ part, submitLabel, onSaved }: FiscalSettingsFormProps) {
  const { form, query, mutation, onSubmit, regime, environment, hasInvalid } = useFiscalSettingsForm(onSaved);

  if (query.isLoading) return <div className="h-64 animate-pulse rounded-xl bg-gray-50" />;
  if (query.isError) {
    return <ErrorPanel title="Não foi possível carregar a configuração" error={query.error} onRetry={() => void query.refetch()} />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {part === "data" ? (
        <>
          <FiscalCompanySection form={form} regime={regime} />
          <FiscalTaxSection form={form} regime={regime} />
        </>
      ) : (
        <FiscalNumberingSection form={form} environment={environment} />
      )}

      {hasInvalid && <InlineAlert message="Confira os campos marcados em vermelho. Se nada aparecer aqui, complete a etapa 2 primeiro." />}
      {mutation.isError && <InlineAlert message={getErrorMessage(mutation.error)} />}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        {mutation.isSuccess && !form.formState.isDirty && <p className="text-sm text-green-700">Salvo.</p>}
        <Button type="submit" loading={mutation.isPending}>
          <Save className="h-4 w-4" aria-hidden="true" />
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

import { Save } from "lucide-react";

import Button from "@/components/ui/Button";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { FiscalCompanySection } from "@/features/fiscal/components/fiscal-settings/FiscalCompanySection";
import { FiscalNumberingSection } from "@/features/fiscal/components/fiscal-settings/FiscalNumberingSection";
import { FiscalTaxSection } from "@/features/fiscal/components/fiscal-settings/FiscalTaxSection";
import { useFiscalSettingsForm } from "@/features/fiscal/hooks/useFiscalSettingsForm";
import { getErrorMessage } from "@/utils/errors";

/** Dados fiscais da empresa (regime, inscrições, numeração e impostos). */
export function FiscalSettingsForm() {
  const { form, query, mutation, onSubmit, regime, environment } = useFiscalSettingsForm();

  if (query.isLoading) return <div className="h-96 animate-pulse rounded-xl bg-white" />;
  if (query.isError) {
    return <ErrorPanel title="Não foi possível carregar a configuração" error={query.error} onRetry={() => void query.refetch()} />;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <FiscalCompanySection form={form} regime={regime} />
      <FiscalNumberingSection form={form} environment={environment} />
      <FiscalTaxSection form={form} regime={regime} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
        {mutation.isError && <InlineAlert message={getErrorMessage(mutation.error)} />}
        {mutation.isSuccess && !form.formState.isDirty && <p className="text-sm text-green-700">Configuração salva.</p>}
        <Button type="submit" loading={mutation.isPending} disabled={!form.formState.isDirty}>
          <Save className="h-4 w-4" aria-hidden="true" />
          Salvar configuração
        </Button>
      </div>
    </form>
  );
}


import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { FiscalOptionalSettings } from "@/features/fiscal/components/fiscal-settings/FiscalOptionalSettings";
import { FiscalSetupWizard } from "@/features/fiscal/components/fiscal-settings/FiscalSetupWizard";
import { useFiscalSettingsQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { CompanyProfileForm } from "@/features/settings/components/company-profile/CompanyProfileForm";

export function InvoiceSettings() {
  const { data: settings, isLoading, isError, error, refetch } = useFiscalSettingsQuery();

  return (
    <div className="space-y-6 sm:space-y-8">
      <PageTitle
        title="Configurar nota fiscal"
        description="Siga as etapas na ordem. É feito uma vez só."
      />

      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-white" />}
      {isError && <ErrorPanel title="Não foi possível carregar a configuração" error={error} onRetry={() => void refetch()} />}

      {settings && (
        <>
          <FiscalSetupWizard settings={settings} companyForm={<CompanyProfileForm embedded />} />
          <FiscalOptionalSettings settings={settings} />
        </>
      )}
    </div>
  );
}

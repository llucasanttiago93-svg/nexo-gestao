import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { CertificateCard } from "@/features/fiscal/components/fiscal-settings/CertificateCard";
import { FiscalSettingsForm } from "@/features/fiscal/components/fiscal-settings/FiscalSettingsForm";
import { FiscalSetupChecklist } from "@/features/fiscal/components/fiscal-settings/FiscalSetupChecklist";
import { MarketplacesCard } from "@/features/fiscal/components/fiscal-settings/MarketplacesCard";
import { NfceCscCard } from "@/features/fiscal/components/fiscal-settings/NfceCscCard";
import { ProviderConnectCard } from "@/features/fiscal/components/fiscal-settings/ProviderConnectCard";
import { useFiscalSettingsQuery } from "@/features/fiscal/hooks/fiscal.queries";

export function InvoiceSettings() {
  const { data: settings, isLoading, isError, error, refetch } = useFiscalSettingsQuery();

  return (
    <div className="space-y-5 sm:space-y-6">
      <Link to="/invoices" className="inline-flex items-center gap-1 text-sm text-[var(--color-text-secondary)]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Notas fiscais
      </Link>

      <PageTitle
        title="Configurar nota fiscal"
        description="Faça uma vez: dados fiscais da empresa, provedor e certificado. Depois é só emitir pelos pedidos."
      />

      {isLoading && <div className="h-64 animate-pulse rounded-xl bg-white" />}
      {isError && <ErrorPanel title="Não foi possível carregar a configuração" error={error} onRetry={() => void refetch()} />}

      {settings && (
        <>
          <FiscalSetupChecklist settings={settings} />
          <FiscalSettingsForm />
          <ProviderConnectCard settings={settings} />
          <CertificateCard settings={settings} />
          <NfceCscCard settings={settings} />
          <MarketplacesCard settings={settings} />
        </>
      )}
    </div>
  );
}

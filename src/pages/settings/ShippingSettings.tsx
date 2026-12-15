import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { CorreiosConnectForm } from "@/features/shipping/components/settings/CorreiosConnectForm";
import { ShippingBoxesForm } from "@/features/shipping/components/settings/ShippingBoxesForm";
import { ShippingPreferencesForm } from "@/features/shipping/components/settings/ShippingPreferencesForm";
import { useShippingSettingsQuery } from "@/features/shipping/hooks/shipping.queries";

export function ShippingSettings() {
  const query = useShippingSettingsQuery();

  return (
    <div className="space-y-5">
      <PageTitle
        title="Envio e etiquetas"
        description="Ligue o contrato dos Correios para gerar a etiqueta de envio direto do pedido."
        learnMore="Envios por outras transportadoras (Jadlog, motoboy...) não precisam de configuração: no pedido, use “Informar rastreio” e “Imprimir etiqueta de endereço”."
      />
      {query.isError && <ErrorPanel title="Não foi possível carregar a configuração de envio" error={query.error} onRetry={() => void query.refetch()} />}
      {query.isLoading && <div className="h-64 animate-pulse rounded-xl bg-slate-100" />}
      {query.data && (
        <>
          <CorreiosConnectForm settings={query.data} />
          <ShippingBoxesForm />
          <ShippingPreferencesForm settings={query.data} />
        </>
      )}
    </div>
  );
}

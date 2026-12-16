import { useSearchParams } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { PosSessionScreen } from "@/features/pos/components/session/PosSessionScreen";

export function Pos() {
  const [params, setParams] = useSearchParams();

  return (
    <div className="space-y-5">
      <PageTitle
        title="PDV (frente de caixa)"
        description="Venda passo a passo: produtos, cliente e pagamento. Salve em aberto para terminar depois."
      />
      <PosSessionScreen initialOrderId={params.get("order")} onInitialOrderOpened={() => setParams({}, { replace: true })} />
    </div>
  );
}

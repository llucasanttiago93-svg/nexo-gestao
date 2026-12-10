import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { PurchaseDetailsView } from "@/features/purchases/components/PurchaseDetailsView";
import { usePurchaseQuery } from "@/features/purchases/hooks/purchases.queries";
import { getErrorMessage } from "@/utils/errors";

export function PurchaseDetails() {
  const { id } = useParams<{ id: string }>();
  const query = usePurchaseQuery(id);

  return (
    <div className="space-y-5">
      <Link to="/purchases" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" />
        Compras
      </Link>

      <PageTitle
        title={query.data ? `Compra #${query.data.number}` : "Compra"}
        description="Mercadoria recebida, custo e pagamento."
      />

      {query.isLoading && <p className="text-sm text-slate-500">Carregando compra...</p>}

      {query.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {getErrorMessage(query.error, "Não foi possível carregar a compra.")}
        </p>
      )}

      {query.data && <PurchaseDetailsView purchase={query.data} />}
    </div>
  );
}

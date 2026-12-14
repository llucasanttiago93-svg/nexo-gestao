import { Link } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { usePurchasesQuery } from "@/features/purchases/hooks/purchases.queries";
import { useSettings } from "@/features/settings/hooks/useSettings";

/** Últimas compras feitas com o fornecedor, com atalho para registrar uma nova. */
export function SupplierPurchasesCard({ supplierId }: { supplierId: string }) {
  const query = usePurchasesQuery({ supplierId, pageSize: 5 });
  const { formatCurrency, formatDate } = useSettings();

  if (query.isError) {
    return <ErrorPanel title="Não foi possível carregar as compras deste fornecedor" error={query.error} onRetry={() => void query.refetch()} />;
  }
  if (!query.data) return <div className="h-32 animate-pulse rounded-xl bg-slate-100" />;

  const { purchases, total } = query.data;

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Compras deste fornecedor</h2>
          <p className="mt-1 text-sm text-slate-500">
            {total === 0 ? "Nenhuma compra registrada ainda." : `${total} ${total === 1 ? "compra registrada" : "compras registradas"}. As mais recentes:`}
          </p>
        </div>
        <Link to="/purchases/new" className="shrink-0 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium hover:bg-slate-50">
          Registrar compra
        </Link>
      </div>
      {purchases.length > 0 && (
        <ul className="divide-y divide-slate-100">
          {purchases.map((purchase) => (
            <li key={purchase.id}>
              <Link to={`/purchases/${purchase.id}`} className="flex items-center justify-between gap-3 py-2 text-sm hover:text-blue-700">
                <span>Compra nº {purchase.number} · {formatDate(purchase.purchaseDate)} · {purchase.itemsCount} {purchase.itemsCount === 1 ? "item" : "itens"}</span>
                <span className="font-semibold">{formatCurrency(purchase.total)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

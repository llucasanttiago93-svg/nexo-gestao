import { Link } from "react-router-dom";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PurchaseDetails } from "@/features/purchases/purchases.types";

const CARD = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium text-slate-900">{value}</dd>
    </div>
  );
}

/** Resumo da compra e os produtos que entraram no estoque. */
export function PurchaseDetailsView({ purchase }: { purchase: PurchaseDetails }) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <div className="space-y-5">
      <section className={CARD}>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Info label="Fornecedor" value={purchase.supplierName} />
          <Info label="Data" value={formatDate(purchase.purchaseDate)} />
          <Info label="Parcelas" value={`${purchase.installments}x`} />
          <Info label="Total" value={formatCurrency(purchase.total)} />
        </dl>
        {purchase.notes && <p className="mt-4 text-sm text-slate-600">{purchase.notes}</p>}
        {purchase.payableId && (
          <Link to="/finance" className="mt-4 inline-block text-sm font-medium text-blue-600 hover:underline">
            Ver a conta a pagar no financeiro
          </Link>
        )}
      </section>

      <section className={CARD}>
        <h2 className="mb-3 text-sm font-semibold text-slate-900">Produtos que entraram no estoque</h2>
        <ul className="divide-y divide-slate-100">
          {purchase.items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-900">{item.productName}</p>
                <p className="text-xs text-slate-500">
                  {item.sku} · {item.quantity} × {formatCurrency(item.unitCost)}
                </p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-slate-900">{formatCurrency(item.total)}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

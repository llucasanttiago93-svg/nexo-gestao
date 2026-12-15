import { Link, useNavigate } from "react-router-dom";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { Purchase } from "@/features/purchases/purchases.types";

function itemsLabel(count: number): string {
  return count === 1 ? "1 produto" : `${count} produtos`;
}

/** Lista de compras: tabela no computador, cartões no celular. */
export function PurchasesList({ purchases }: { purchases: Purchase[] }) {
  const navigate = useNavigate();
  const { formatCurrency, formatDate } = useSettings();

  return (
    <>
      <ul className="space-y-3 md:hidden">
        {purchases.map((purchase) => (
          <li key={purchase.id}>
            <Link to={`/purchases/${purchase.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm active:bg-slate-50">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-900">{purchase.supplierName}</p>
                  <p className="text-xs text-slate-500">
                    #{purchase.number} · {formatDate(purchase.purchaseDate)} · {itemsLabel(purchase.itemsCount)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold text-slate-900">{formatCurrency(purchase.total)}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm md:block">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">Nº</th>
              <th className="px-4 py-3 font-medium">Data</th>
              <th className="px-4 py-3 font-medium">Fornecedor</th>
              <th className="px-4 py-3 font-medium">Produtos</th>
              <th className="px-4 py-3 font-medium">Parcelas</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {purchases.map((purchase) => (
              <tr key={purchase.id} tabIndex={0} aria-label={`Abrir compra ${purchase.number}`}
                onClick={() => navigate(`/purchases/${purchase.id}`)} onKeyDown={(event) => event.key === "Enter" && navigate(`/purchases/${purchase.id}`)}
                className="cursor-pointer border-t border-slate-100 transition hover:bg-slate-50 focus:bg-slate-50 focus:outline-none">
                <td className="px-4 py-3 font-semibold text-slate-900">#{purchase.number}</td>
                <td className="px-4 py-3 text-slate-600">{formatDate(purchase.purchaseDate)}</td>
                <td className="px-4 py-3 text-slate-900">{purchase.supplierName}</td>
                <td className="px-4 py-3 text-slate-600">{itemsLabel(purchase.itemsCount)}</td>
                <td className="px-4 py-3 text-slate-600">{purchase.installments}x</td>
                <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(purchase.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

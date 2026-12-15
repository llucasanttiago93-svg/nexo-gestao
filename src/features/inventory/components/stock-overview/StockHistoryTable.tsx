import { Link } from "react-router-dom";

import { formatMovementQuantity, getMovementLink, MOVEMENT_LABELS } from "@/features/inventory/inventory.rules";

import type { StockMovementWithProduct } from "@/features/inventory/inventory.types";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

function MovementType({ movement }: { movement: StockMovementWithProduct }) {
  const link = getMovementLink(movement.type, movement.referenceId);
  const label = MOVEMENT_LABELS[movement.type] ?? movement.type;

  return link ? <Link to={link} className="text-blue-600 hover:underline">{label}</Link> : <span>{label}</span>;
}

/** Celular: um cartão por entrada ou saída. */
function StockHistoryCards({ movements }: { movements: StockMovementWithProduct[] }) {
  return (
    <ul className="divide-y divide-slate-100 md:hidden">
      {movements.map((movement) => (
        <li key={movement.id} className="flex items-start justify-between gap-3 py-3">
          <div className="min-w-0">
            <Link to={`/products/${movement.productPageId}/edit`} className="block truncate text-sm font-medium text-slate-900">
              {movement.productName}
            </Link>
            <p className="mt-0.5 text-xs text-slate-600"><MovementType movement={movement} /></p>
            <p className="mt-0.5 text-xs text-slate-400">
              {formatDateTime(movement.createdAt)}{movement.userName ? ` · ${movement.userName}` : ""}
            </p>
            {movement.notes && <p className="mt-0.5 text-xs text-slate-500">{movement.notes}</p>}
          </div>
          <div className="shrink-0 text-right">
            <p className={`text-sm font-semibold ${movement.quantity > 0 ? "text-green-600" : "text-red-600"}`}>{formatMovementQuantity(movement.quantity)}</p>
            <p className="text-xs text-slate-500">ficou {movement.stockAfter ?? "—"}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Uma linha por entrada ou saída, da mais recente para a mais antiga (cartões no celular). */
export function StockHistoryTable({ movements }: { movements: StockMovementWithProduct[] }) {
  return (
    <>
    <StockHistoryCards movements={movements} />
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-500">
            <th className="py-2 pr-3 font-medium">Quando</th>
            <th className="py-2 pr-3 font-medium">Produto</th>
            <th className="py-2 pr-3 font-medium">O que foi</th>
            <th className="py-2 pr-3 text-right font-medium">Quantidade</th>
            <th className="py-2 text-right font-medium">Ficou</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {movements.map((movement) => (
            <tr key={movement.id} className="align-top">
              <td className="py-2.5 pr-3 text-slate-600">
                {formatDateTime(movement.createdAt)}
                {movement.userName && <span className="block text-xs text-slate-400">{movement.userName}</span>}
              </td>
              <td className="py-2.5 pr-3">
                <Link to={`/products/${movement.productPageId}/edit`} className="font-medium text-slate-900 hover:underline">
                  {movement.productName}
                </Link>
                {movement.productSku && <span className="block text-xs text-slate-400">{movement.productSku}</span>}
              </td>
              <td className="py-2.5 pr-3 text-slate-700">
                <MovementType movement={movement} />
                {movement.notes && <span className="block text-xs text-slate-500">{movement.notes}</span>}
              </td>
              <td className={`py-2.5 pr-3 text-right font-semibold ${movement.quantity > 0 ? "text-green-600" : "text-red-600"}`}>
                {formatMovementQuantity(movement.quantity)}
              </td>
              <td className="py-2.5 text-right text-slate-600">{movement.stockAfter ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

import { Link } from "react-router-dom";

import {
  formatMovementQuantity,
  getMovementLink,
  MOVEMENT_LABELS,
} from "@/features/inventory/inventory.rules";

import type { StockMovement } from "@/features/inventory/inventory.types";

function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

/** Entradas (verde) e saídas (vermelho), da mais recente para a mais antiga. */
export function StockMovementsList({ movements }: { movements: StockMovement[] }) {

  return (
    <ul className="divide-y divide-slate-100">
      {movements.map((movement) => {
        const link = getMovementLink(movement.type, movement.referenceId);
        const isEntry = movement.quantity > 0;

        return (
          <li key={movement.id} className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-slate-900">
                {link ? (
                  <Link to={link} className="hover:underline">{MOVEMENT_LABELS[movement.type]}</Link>
                ) : (
                  MOVEMENT_LABELS[movement.type]
                )}
              </p>
              <p className="text-xs text-slate-500">
                {formatDateTime(movement.createdAt)}
                {movement.userName ? ` · ${movement.userName}` : ""}
              </p>
              {movement.notes && <p className="mt-0.5 text-xs text-slate-600">{movement.notes}</p>}
            </div>

            <div className="shrink-0 text-right">
              <p className={`text-sm font-semibold ${isEntry ? "text-green-600" : "text-red-600"}`}>
                {formatMovementQuantity(movement.quantity)}
              </p>
              {movement.stockAfter !== null && (
                <p className="text-xs text-slate-500">saldo {movement.stockAfter}</p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

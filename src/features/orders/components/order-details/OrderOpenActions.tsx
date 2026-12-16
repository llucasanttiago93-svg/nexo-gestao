import { PencilLine, ScanBarcode } from "lucide-react";
import { Link } from "react-router-dom";

import { Can } from "@/features/permissions/components/Can";
import { canEditOpenOrder } from "@/features/orders/orders.rules";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

import type { Order } from "@/features/orders/orders.types";

const BUTTON = "inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold";

/** Pedido em aberto sem nada recebido: mudar o pedido aqui ou abrir no caixa para receber. */
export function OrderOpenActions({ order }: { order: Order }) {
  const { canAccess } = useModuleAccess();
  if (!canEditOpenOrder(order)) return null;

  return (
    <Can permission="orders.edit">
      <div className="flex gap-2">
        <Link to={`/orders/${order.id}/edit`} className={`${BUTTON} border border-[var(--color-border)] bg-white text-[var(--color-text-primary)] hover:bg-slate-50`}>
          <PencilLine className="h-4 w-4" aria-hidden="true" /> Editar pedido
        </Link>
        {canAccess("pos") && (
          <Link to={`/pos?order=${order.id}`} title="Abre o pedido no caixa para mudar, receber ou finalizar"
            className={`${BUTTON} bg-green-600 text-white hover:bg-green-700`}>
            <ScanBarcode className="h-4 w-4" aria-hidden="true" /> Abrir no PDV
          </Link>
        )}
      </div>
    </Can>
  );
}

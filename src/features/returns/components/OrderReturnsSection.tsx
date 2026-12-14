import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Can } from "@/features/permissions/components/Can";
import { ReturnFormModal } from "@/features/returns/components/ReturnFormModal";
import { useOrderReturnsQuery } from "@/features/returns/hooks/returns.queries";
import { REFUND_LABELS } from "@/features/returns/returns.constants";
import { getReturnBlocker, getReturnableQuantities } from "@/features/returns/returns.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderDetails } from "@/features/orders/orders.types";

/** Devoluções do pedido e o botão para registrar uma nova (troca ou devolução de dinheiro). */
export function OrderReturnsSection({ order }: { order: OrderDetails }) {
  const { formatCurrency } = useSettings();
  const query = useOrderReturnsQuery(order.id);
  const [open, setOpen] = useState(false);
  const returns = query.data ?? [];
  const blocker = getReturnBlocker(order, getReturnableQuantities(order.items, returns));

  if (query.isError) return null;

  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Devoluções e trocas</h2>
        {!blocker && (
          <Can permission="orders.edit">
            <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <RotateCcw className="h-4 w-4" /> Registrar devolução ou troca
            </button>
          </Can>
        )}
      </div>

      {returns.length === 0 ? (
        <p className="mt-2 text-sm text-slate-500">{blocker ?? "Nenhuma devolução. Se o cliente trouxer algo de volta, registre aqui: o estoque volta sozinho."}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {returns.map((entry) => (
            <li key={entry.id} className="rounded-lg bg-slate-50 p-3 text-sm">
              <p className="flex justify-between gap-2 font-medium text-slate-800">
                <span>{new Date(entry.createdAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })} · {REFUND_LABELS[entry.refundMethod]}</span>
                <span>{formatCurrency(entry.amount)}</span>
              </p>
              <p className="text-slate-600">{entry.items.map((item) => `${item.quantity}x ${item.productName}`).join(", ")}</p>
              {entry.reason && <p className="text-xs text-slate-500">Motivo: {entry.reason}</p>}
            </li>
          ))}
        </ul>
      )}

      <ReturnFormModal open={open} order={order} returns={returns} onClose={() => setOpen(false)} />
    </section>
  );
}

import { Pencil } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderCreateItem } from "@/features/orders/orders.types";

/** Linha do item na venda: clicar abre a janela para mudar quantidade, valor e desconto. */
export function PosCartItem({ item, onEdit }: { item: OrderCreateItem; onEdit: () => void }) {
  const { formatCurrency } = useSettings();
  const discount = item.discount ?? 0;

  return (
    <li>
      <button type="button" onClick={onEdit} title="Alterar quantidade, valor ou desconto"
        className="group flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition hover:bg-slate-50">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-slate-900">{item.productName}</span>
          <span className="block text-xs text-slate-500">
            {item.quantity} × {formatCurrency(item.unitPrice)}
            {discount > 0 && <span className="text-green-700"> · desconto {formatCurrency(discount)}</span>}
          </span>
        </span>
        <span className="shrink-0 text-sm font-semibold text-slate-900">{formatCurrency(item.totalPrice)}</span>
        <Pencil className="h-4 w-4 shrink-0 text-slate-300 group-hover:text-blue-600" aria-hidden="true" />
      </button>
    </li>
  );
}

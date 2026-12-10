import { Minus, Plus, Trash2 } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderCreateItem } from "@/features/orders/orders.types";

interface PosCartItemProps {
  item: OrderCreateItem;
  stock: number;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

const STEP_BUTTON =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition active:bg-slate-100 disabled:opacity-40";

export function PosCartItem({ item, stock, onQuantityChange, onRemove }: PosCartItemProps) {
  const { formatCurrency } = useSettings();

  return (
    <li className="flex items-center gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-slate-900">{item.productName}</p>
        <p className="text-xs text-slate-500">{formatCurrency(item.unitPrice)} cada</p>
      </div>

      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={`Diminuir ${item.productName}`} disabled={item.quantity <= 1}
          onClick={() => onQuantityChange(item.quantity - 1)} className={STEP_BUTTON}>
          <Minus size={15} />
        </button>
        <span className="w-8 text-center text-sm font-semibold text-slate-900">{item.quantity}</span>
        <button type="button" aria-label={`Aumentar ${item.productName}`} disabled={item.quantity >= stock}
          onClick={() => onQuantityChange(item.quantity + 1)} className={STEP_BUTTON}>
          <Plus size={15} />
        </button>
      </div>

      <span className="w-20 shrink-0 text-right text-sm font-semibold text-slate-900 sm:w-24">
        {formatCurrency(item.totalPrice)}
      </span>

      <button type="button" aria-label={`Remover ${item.productName}`} onClick={onRemove}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600">
        <Trash2 size={16} />
      </button>
    </li>
  );
}

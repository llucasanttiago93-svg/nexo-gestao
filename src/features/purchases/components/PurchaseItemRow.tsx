import { Trash2 } from "lucide-react";

import { calculateItemTotal } from "@/features/purchases/purchases.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PurchaseDraftItem } from "@/features/purchases/purchases.types";

interface PurchaseItemRowProps {
  item: PurchaseDraftItem;
  onChange: (changes: Partial<Pick<PurchaseDraftItem, "quantity" | "unitCost">>) => void;
  onRemove: () => void;
}

const INPUT =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";

/** Uma linha da compra: quantidade e custo editáveis. Vira cartão no celular. */
export function PurchaseItemRow({ item, onChange, onRemove }: PurchaseItemRowProps) {
  const { formatCurrency } = useSettings();

  return (
    <li className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_96px_128px_112px_40px] sm:items-center sm:rounded-none sm:border-0 sm:border-b sm:px-0">
      <div className="col-span-2 min-w-0 sm:col-span-1">
        <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
        <p className="text-xs text-slate-500">{item.sku}</p>
      </div>

      <label className="text-xs text-slate-500">
        <span className="sm:sr-only">Quantidade</span>
        <input
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={item.quantity}
          onChange={(event) => onChange({ quantity: Number(event.target.value) })}
          className={INPUT}
        />
      </label>

      <label className="text-xs text-slate-500">
        <span className="sm:sr-only">Custo unitário</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          step="0.01"
          value={item.unitCost}
          onChange={(event) => onChange({ unitCost: Number(event.target.value) })}
          className={INPUT}
        />
      </label>

      <p className="self-center text-sm font-semibold text-slate-900 sm:text-right">
        {formatCurrency(calculateItemTotal(item))}
      </p>

      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remover ${item.name}`}
        className="flex h-10 w-10 items-center justify-center justify-self-end rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </li>
  );
}

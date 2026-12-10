import { Loader2 } from "lucide-react";

import { formatMovementQuantity } from "@/features/inventory/inventory.rules";

import type { useStockAdjustment } from "@/features/inventory/hooks/useStockAdjustment";

const FIELD =
  "mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";

/** Informe o estoque contado e o motivo; o sistema calcula a diferença. */
export function StockAdjustForm({ adjustment }: { adjustment: ReturnType<typeof useStockAdjustment> }) {
  return (
    <div className="space-y-3 rounded-xl bg-slate-50 p-4">
      <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
        <label className="block text-sm font-medium text-slate-700">
          Estoque correto
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={adjustment.newStock}
            onChange={(event) => adjustment.setNewStock(event.target.value)}
            className={FIELD}
          />
        </label>

        <label className="block text-sm font-medium text-slate-700">
          Motivo
          <input
            value={adjustment.notes}
            onChange={(event) => adjustment.setNotes(event.target.value)}
            placeholder="Ex.: contagem, avaria, troca, brinde"
            className={FIELD}
          />
        </label>
      </div>

      {adjustment.difference !== 0 && (
        <p className="text-sm text-slate-600">
          Diferença: <strong>{formatMovementQuantity(adjustment.difference)}</strong>
        </p>
      )}

      {adjustment.errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{adjustment.errorMessage}</p>}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={adjustment.cancel}
          className="h-11 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={adjustment.submit}
          disabled={adjustment.isSubmitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {adjustment.isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Salvar ajuste
        </button>
      </div>
    </div>
  );
}

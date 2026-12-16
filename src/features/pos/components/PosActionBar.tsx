import { Eraser, Save } from "lucide-react";
import { useState } from "react";

import { PosClearConfirm } from "@/features/pos/components/PosClearConfirm";
import { PosShortcutsHint } from "@/features/pos/components/PosShortcutsHint";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosSale } from "@/features/pos/hooks/usePosSale";

const BUTTON = "inline-flex h-12 min-w-0 xl:h-10 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

/** Barra de baixo, como no Bling: limpar, deixar em aberto e o total da venda. Finalizar fica na aba Pagamento. */
export function PosActionBar({ sale }: { sale: PosSale }) {
  const { formatCurrency } = useSettings();
  const [confirming, setConfirming] = useState(false);
  const { checkout, saveOpen, hasItems, canSell } = sale;
  const editing = checkout.editing;

  return (
    <div className="space-y-3">
      {saveOpen.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{saveOpen.error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="grid grid-cols-2 gap-2 sm:w-[24rem] sm:shrink">
          <button type="button" onClick={() => setConfirming(true)} disabled={!hasItems && !editing} title="Limpar a venda"
            className={`${BUTTON} border-slate-200 bg-white text-slate-600 hover:text-red-700`}>
            <Eraser className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Limpar</span>
          </button>
          <button type="button" onClick={saveOpen.save} disabled={!canSell} title="Guarda o pedido sem receber, para terminar depois"
            className={`${BUTTON} border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100`}>
            <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{saveOpen.isSaving ? "Salvando..." : "Deixar em aberto"}</span>
          </button>
        </div>
        <PosShortcutsHint />
        <div className="flex items-baseline justify-between gap-3 sm:ml-auto sm:justify-end">
          <span className="text-base text-slate-600">Total</span>
          <span className="text-3xl font-bold text-slate-900">{formatCurrency(checkout.total)}</span>
        </div>
      </div>
      <PosClearConfirm open={confirming} orderNumber={editing?.orderNumber ?? null} onConfirm={sale.clear} onClose={() => setConfirming(false)} />
    </div>
  );
}

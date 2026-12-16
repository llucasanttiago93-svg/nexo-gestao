import { ArrowRight, Save, Trash2 } from "lucide-react";

import { NEXT_ACTION_LABELS } from "@/features/pos/pos.steps.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosSale } from "@/features/pos/hooks/usePosSale";

const SECONDARY = "inline-flex h-12 min-w-0 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

/** Barra de baixo, como no Bling: excluir, salvar em aberto, avançar/finalizar e o total da venda. */
export function PosActionBar({ sale }: { sale: PosSale }) {
  const { formatCurrency } = useSettings();
  const { checkout, saveOpen, hasItems, canSell, nextAction } = sale;
  const editing = checkout.editing;
  const stepping = nextAction === "go_to_payment" || nextAction === "continue_to_method";

  const clear = () => {
    const message = editing
      ? `Sair do pedido #${editing.orderNumber} sem salvar? Ele continua em aberto como estava.`
      : "Excluir a venda atual? Os produtos saem do carrinho.";
    if (window.confirm(message)) checkout.cancelSale();
  };

  return (
    <div className="space-y-3">
      {(checkout.error || saveOpen.error) && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{checkout.error ?? saveOpen.error}</p>
      )}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="flex items-baseline justify-between gap-3 lg:order-last lg:ml-auto lg:justify-end">
          <span className="text-base text-slate-600">Total</span>
          <span className="text-3xl font-bold text-slate-900">{formatCurrency(checkout.total)}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.5fr)] lg:w-[36rem] lg:shrink">
          <button type="button" onClick={clear} disabled={!hasItems && !editing} title={editing ? "Sair sem salvar" : "Excluir venda"}
            className={`${SECONDARY} border-slate-200 bg-white text-slate-600 hover:text-red-700`}>
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{editing ? "Sair sem salvar" : "Excluir venda"}</span>
          </button>
          <button type="button" onClick={saveOpen.save} disabled={!canSell} title="Guarda o pedido sem receber, para terminar depois"
            className={`${SECONDARY} border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100`}>
            <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{saveOpen.isSaving ? "Salvando..." : "Salvar em aberto"}</span>
          </button>
          <button type="button" onClick={sale.advance} disabled={!canSell || nextAction === "choose_method"}
            className="col-span-2 inline-flex h-12 min-w-0 items-center justify-center gap-2 rounded-xl bg-green-600 px-3 text-base font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-1">
            <span className="truncate">{checkout.isFinishing ? "Finalizando..." : NEXT_ACTION_LABELS[nextAction]}</span>
            {stepping && <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </div>
  );
}

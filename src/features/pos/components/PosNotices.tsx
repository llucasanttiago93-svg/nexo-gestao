import { CheckCircle2, PencilLine } from "lucide-react";
import { Link } from "react-router-dom";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosSale } from "@/features/pos/hooks/usePosSale";

const LINK = "inline-flex h-9 items-center rounded-lg border bg-white px-3 text-sm font-medium";

/** Pedido salvo em aberto: número, valor e o caminho para ver o pedido. */
function SavedNotice({ sale }: { sale: PosSale }) {
  const { formatCurrency } = useSettings();
  const saved = sale.saveOpen.saved;
  if (!saved) return null;
  return (
    <div role="status" className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-center gap-2 text-sm text-blue-900">
        <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-600" aria-hidden="true" />
        <span>Pedido <strong>#{saved.orderNumber}</strong> {saved.updated ? "atualizado" : "salvo"} em aberto ({formatCurrency(saved.total)}). Os produtos já saíram do estoque.</span>
      </p>
      <div className="flex gap-2">
        <Link to={`/orders/${saved.orderId}`} className={`${LINK} border-blue-300 text-blue-800`}>Ver pedido</Link>
        <button type="button" onClick={sale.saveOpen.dismiss} className={`${LINK} border-blue-300 text-blue-800`}>Fechar aviso</button>
      </div>
    </div>
  );
}

/** Pedido reaberto na tela, e o que não deu para trazer dele. */
function EditingNotice({ sale }: { sale: PosSale }) {
  const { editing } = sale.checkout;
  const { error, missing, dismiss } = sale.reopen;
  return (
    <>
      {editing && (
        <p className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <PencilLine className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Você está mexendo no pedido <strong>#{editing.orderNumber}</strong>. Salve de novo para guardar as mudanças ou finalize para receber.</span>
        </p>
      )}
      {(error || missing.length > 0) && (
        <div role="alert" className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <span>{error ?? `Não está mais à venda e saiu do pedido: ${missing.join(", ")}. Confira antes de salvar.`}</span>
          <button type="button" onClick={dismiss} className="shrink-0 font-medium underline">Entendi</button>
        </div>
      )}
    </>
  );
}

/** Avisos no topo do caixa. */
export function PosNotices({ sale }: { sale: PosSale }) {
  return (
    <>
      <SavedNotice sale={sale} />
      <EditingNotice sale={sale} />
    </>
  );
}

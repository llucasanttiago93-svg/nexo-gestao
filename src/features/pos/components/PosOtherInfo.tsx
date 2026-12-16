import { SALES_CHANNEL_OPTIONS } from "@/features/orders/orders.constants";
import { POS_FIELD, POS_LABEL } from "@/features/pos/components/pos.styles";

import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

/** Outras informações (fechadas num link): onde foi a venda e observação. */
export function PosOtherInfo({ checkout }: { checkout: PosCheckout }) {
  const filled = Boolean(checkout.notes) || checkout.salesChannel !== "store";
  return (
    <details open={filled} className="rounded-lg border border-slate-200 px-3 py-2">
      <summary className="cursor-pointer text-sm font-semibold text-slate-900">Outras informações <span className="font-normal text-slate-500">(onde foi a venda, observação)</span></summary>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pos-channel" className={POS_LABEL}>Onde foi a venda?</label>
          <select id="pos-channel" value={checkout.salesChannel} onChange={(event) => checkout.setSalesChannel(event.target.value)} className={POS_FIELD}>
            <option value="">Não informado</option>
            {SALES_CHANNEL_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pos-notes" className={POS_LABEL}>Observação</label>
          <textarea id="pos-notes" rows={2} value={checkout.notes} onChange={(event) => checkout.setNotes(event.target.value)}
            placeholder="Ex.: entregar depois das 14h, embrulhar para presente"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </div>
      </div>
    </details>
  );
}

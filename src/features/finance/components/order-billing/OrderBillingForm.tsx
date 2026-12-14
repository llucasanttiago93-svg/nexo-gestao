import { INTERVAL_OPTIONS } from "@/features/finance/finance.billing.rules";
import { PAYMENT_METHOD_OPTIONS } from "@/features/orders/orders.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { useOrderBilling } from "@/features/finance/hooks/useOrderBilling";

const FIELD = "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm";
const LABEL = "mb-1 block text-xs font-medium text-slate-600";

/** Formulário "Lançar cobrança": à vista ou parcelado, com a prévia das parcelas. */
export function OrderBillingForm({ billing }: { billing: ReturnType<typeof useOrderBilling> }) {
  const { formatCurrency, formatDate } = useSettings();
  const { form } = billing;

  return (
    <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); billing.launch(); }}>
      <div className="grid grid-cols-2 gap-2">
        <label>
          <span className={LABEL}>Parcelas</span>
          <select className={FIELD} value={form.installments} onChange={(e) => billing.setForm({ installments: Number(e.target.value) })}>
            {Array.from({ length: 12 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>{count === 1 ? "À vista (1x)" : `${count}x`}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={LABEL}>{form.installments === 1 ? "Vencimento" : "1ª parcela vence"}</span>
          <input type="date" className={FIELD} value={form.firstDueDate} onChange={(e) => billing.setForm({ firstDueDate: e.target.value })} />
        </label>
        {form.installments > 1 && (
          <label>
            <span className={LABEL}>As outras vencem</span>
            <select className={FIELD} value={form.intervalDays} onChange={(e) => billing.setForm({ intervalDays: Number(e.target.value) })}>
              {INTERVAL_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
        )}
        <label className={form.installments > 1 ? "" : "col-span-2"}>
          <span className={LABEL}>Forma de pagamento</span>
          <select className={FIELD} value={form.paymentMethod} onChange={(e) => billing.setForm({ paymentMethod: e.target.value })}>
            <option value="">Não definida</option>
            {PAYMENT_METHOD_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
      </div>
      {form.installments > 1 && (
        <ul className="rounded-lg bg-slate-50 p-2 text-xs text-slate-700">
          {billing.preview.map((part) => (
            <li key={part.number} className="flex justify-between py-0.5">
              <span>{part.number}ª · {formatDate(part.dueDate)}</span><span>{formatCurrency(part.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      {billing.launchError && <p role="alert" className="text-sm text-red-700">{billing.launchError}</p>}
      <button type="submit" disabled={billing.isLaunching}
        className="h-10 w-full rounded-lg bg-slate-900 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60">
        {billing.isLaunching ? "Lançando..." : "Lançar no financeiro"}
      </button>
    </form>
  );
}

import Button from "@/components/ui/Button";
import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { usePaymentFeesForm } from "@/features/payment-fees/hooks/usePaymentFeesForm";
import { getPaymentMethodLabel } from "@/features/orders/orders.constants";

const inputClass = "h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

/** Taxa de cada forma de pagamento: entra como desconto estimado na DRE. */
export function PaymentFeesForm() {
  const form = usePaymentFeesForm();

  if (form.query.isError) return <ErrorPanel title="Não foi possível carregar as taxas" error={form.query.error} onRetry={() => void form.query.refetch()} />;
  if (form.query.isLoading) return <div className="h-64 animate-pulse rounded-xl bg-slate-100" />;

  return (
    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="hidden grid-cols-[1fr_8rem_8rem] gap-3 text-xs font-medium text-slate-500 sm:grid">
        <span>Forma de pagamento</span><span>Taxa (%)</span><span>Taxa fixa (R$)</span>
      </div>
      {form.fees.map((fee) => (
        <div key={fee.method} className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_8rem_8rem]">
          <p className="col-span-2 text-sm font-medium text-slate-900 sm:col-span-1 sm:self-center">{getPaymentMethodLabel(fee.method)}</p>
          <label className="text-xs text-slate-500 sm:text-[0]">
            Taxa (%)
            <input type="number" min="0" step="0.01" inputMode="decimal" value={fee.percent} onChange={(event) => form.change(fee.method, "percent", event.target.value)} className={inputClass} />
          </label>
          <label className="text-xs text-slate-500 sm:text-[0]">
            Taxa fixa (R$)
            <input type="number" min="0" step="0.01" inputMode="decimal" value={fee.fixed} onChange={(event) => form.change(fee.method, "fixed", event.target.value)} className={inputClass} />
          </label>
        </div>
      ))}
      {form.error && <InlineAlert message={form.error} />}
      <div className="flex items-center gap-3">
        <Button type="button" onClick={form.save} disabled={form.isSaving || !form.changed} title={form.changed ? undefined : "Mude alguma taxa para salvar"}>
          Salvar taxas
        </Button>
        {form.saved && !form.changed && <span className="text-sm text-green-700">Taxas salvas.</span>}
      </div>
    </section>
  );
}

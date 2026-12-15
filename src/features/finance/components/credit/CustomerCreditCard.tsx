import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { CREDIT_KIND_LABELS } from "@/features/finance/finance.credit.rules";
import { ReceiveCustomerPaymentModal } from "@/features/finance/components/credit/ReceiveCustomerPaymentModal";
import { useCustomerCreditCard } from "@/features/finance/hooks/useCustomerCreditCard";
import { Can } from "@/features/permissions/components/Can";
import { useSettings } from "@/features/settings/hooks/useSettings";

const BASE_BUTTON = "h-9 rounded-lg border px-3 text-sm font-medium disabled:opacity-50";
const BUTTON = `${BASE_BUTTON} border-slate-200 hover:bg-slate-50`;
const FIELD = "h-9 rounded-lg border border-slate-200 px-3 text-sm";

function Amount({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`mt-1 text-lg font-semibold ${tone}`}>{value}</p>
    </div>
  );
}

/** Quanto o cliente deve, quanto tem de crédito, e as ações: receber, usar crédito, lançar crédito. */
export function CustomerCreditCard({ customerId, customerName }: { customerId: string; customerName: string }) {
  const card = useCustomerCreditCard(customerId);
  const { formatCurrency, formatDate } = useSettings();

  if (card.loadError) return <ErrorPanel title="Não foi possível carregar o crédito do cliente" error={card.loadError} onRetry={card.retry} />;
  if (card.isLoading) return <div className="h-40 animate-pulse rounded-xl bg-slate-100" />;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Fiado e crédito</h2>
        <p className="text-xs text-slate-500">Se o cliente pagar mais do que deve, a sobra fica de crédito e abate as próximas compras.</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Amount label="Deve" value={formatCurrency(card.open)} tone={card.open > 0 ? "text-amber-700" : "text-slate-900"} />
        <Amount label="Vencido" value={formatCurrency(card.overdue)} tone={card.overdue > 0 ? "text-red-700" : "text-slate-900"} />
        <Amount label="Crédito" value={formatCurrency(card.creditBalance)} tone={card.creditBalance > 0 ? "text-emerald-700" : "text-slate-900"} />
      </div>
      <Can permission="finance.pay">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={`${BASE_BUTTON} border-slate-900 bg-slate-900 text-white hover:bg-slate-800`} onClick={card.startReceiving}>Receber pagamento</button>
          {card.usable > 0 && (
            <button type="button" className={BUTTON} disabled={card.isApplying} onClick={card.applyCredit}>
              {card.isApplying ? "Abatendo..." : `Usar ${formatCurrency(card.usable)} de crédito no que deve`}
            </button>
          )}
          <Can permission="finance.create">
            <button type="button" className={BUTTON} onClick={card.toggleAdding}>Lançar crédito à mão</button>
          </Can>
        </div>
      </Can>
      {card.adding && (
        <form className="flex flex-col gap-2 rounded-lg bg-slate-50 p-3 sm:flex-row" onSubmit={(event) => { event.preventDefault(); card.submitAdd(); }}>
          <input className={`${FIELD} sm:w-32`} inputMode="decimal" placeholder="Valor" aria-label="Valor do crédito" value={card.addText} onChange={(e) => card.setAddText(e.target.value)} />
          <input className={`${FIELD} flex-1`} placeholder="Motivo (ex.: saldo do sistema antigo)" aria-label="Motivo" value={card.addReason} onChange={(e) => card.setAddReason(e.target.value)} />
          <button type="submit" className={BUTTON} disabled={card.isAdding}>{card.isAdding ? "Salvando..." : "Lançar"}</button>
          <p className="text-xs text-slate-500 sm:hidden">Para tirar crédito, use valor negativo (ex.: -10).</p>
        </form>
      )}
      {card.error && <p role="alert" className="text-sm text-red-700">{card.error}</p>}
      {card.movements.length > 0 && (
        <ul className="divide-y divide-slate-100 text-sm">
          {card.movements.map((movement) => (
            <li key={movement.id} className="flex items-center justify-between gap-3 py-1.5">
              <span className="text-slate-600">{formatDate(movement.createdAt)} · {CREDIT_KIND_LABELS[movement.kind]} · {movement.description}</span>
              <span className={`font-semibold ${movement.amount > 0 ? "text-emerald-700" : "text-slate-700"}`}>
                {movement.amount > 0 ? "+" : "-"} {formatCurrency(Math.abs(movement.amount))}
              </span>
            </li>
          ))}
        </ul>
      )}
      {card.receiving && <ReceiveCustomerPaymentModal customerId={customerId} customerName={customerName} open={card.open} onClose={card.stopReceiving} />}
    </section>
  );
}

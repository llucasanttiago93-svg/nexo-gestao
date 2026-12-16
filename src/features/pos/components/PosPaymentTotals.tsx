import type { ReactNode, RefObject } from "react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosPaymentTotalsProps {
  checkout: PosCheckout;
  subtotal: number;
  discountRef: RefObject<HTMLInputElement | null>;
}

const INPUT = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Box({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </div>
  );
}

function Value({ value, tone = "text-slate-900" }: { value: string; tone?: string }) {
  return <p className={`flex h-11 items-center truncate rounded-lg bg-slate-50 px-3 text-base font-semibold ${tone}`}>{value}</p>;
}

/** Totais como no Bling: subtotal, desconto, frete, dinheiro recebido, troco e total da venda. */
export function PosPaymentTotals({ checkout, subtotal, discountRef }: PosPaymentTotalsProps) {
  const { formatCurrency } = useSettings();
  const cashRow = checkout.rows.length === 1 && checkout.rows[0].method === "cash" ? checkout.rows[0] : null;

  return (
    <section aria-label="Totais" className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-900">Totais</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Box label="Subtotal"><Value value={formatCurrency(subtotal)} /></Box>
        <Box label="Desconto (F4)">
          <div className="flex">
            <input ref={discountRef} inputMode="decimal" placeholder="0,00" aria-label="Desconto" value={checkout.discountText}
              onChange={(event) => checkout.setDiscountText(event.target.value)} className={`${INPUT} rounded-r-none`} />
            <button type="button" onClick={() => checkout.setDiscountMode(checkout.discountMode === "value" ? "percent" : "value")}
              title="Trocar entre R$ e %" className="h-11 w-11 shrink-0 rounded-r-lg border border-l-0 border-slate-200 bg-white text-sm font-medium text-slate-600 hover:bg-slate-50">
              {checkout.discountMode === "value" ? "R$" : "%"}
            </button>
          </div>
        </Box>
        <Box label="Frete"><Value value={formatCurrency(checkout.shipping)} /></Box>
        {cashRow && (
          <>
            <Box label="Recebido em dinheiro">
              <input inputMode="decimal" placeholder="Valor exato" value={cashRow.amountText} aria-label="Recebido em dinheiro"
                onChange={(event) => checkout.updateRow(cashRow.id, { amountText: event.target.value })} className={INPUT} />
            </Box>
            <Box label="Troco"><Value value={formatCurrency(checkout.change)} tone={checkout.change > 0 ? "text-green-700" : "text-slate-900"} /></Box>
          </>
        )}
        <Box label="Total da venda"><Value value={formatCurrency(checkout.total)} /></Box>
      </div>
      {checkout.remaining > 0 && checkout.methodChosen && (
        <p className="text-sm font-medium text-amber-700">Falta receber {formatCurrency(checkout.remaining)}.</p>
      )}
    </section>
  );
}

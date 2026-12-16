import type { ReactNode, RefObject } from "react";

import { PosMoneyDiscountField } from "@/features/pos/components/PosMoneyDiscountField";
import { POS_FIELD } from "@/features/pos/components/pos.styles";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosPaymentTotalsProps {
  checkout: PosCheckout;
  subtotal: number;
  discountRef: RefObject<HTMLInputElement | null>;
}

function Box({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </div>
  );
}

function Value({ value, tone = "text-slate-900" }: { value: string; tone?: string }) {
  return <p className={`flex h-11 items-center truncate rounded-lg bg-slate-50 px-3 text-base font-semibold ${tone}`}>{value}</p>;
}

/** Totais como no Bling: subtotal, desconto (R$ ou %), frete, total e, se tem dinheiro, o recebido e o troco. */
export function PosPaymentTotals({ checkout, subtotal, discountRef }: PosPaymentTotalsProps) {
  const { formatCurrency } = useSettings();
  const { installments } = checkout;

  return (
    <section aria-label="Totais" className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-900">Totais</h3>
      <div className="grid grid-cols-2 gap-3 @xl:grid-cols-3">
        <Box label="Subtotal"><Value value={formatCurrency(subtotal)} /></Box>
        <PosMoneyDiscountField id="pos-discount" label="Desconto (F4)" value={checkout.discountText} mode={checkout.discountMode}
          onChange={checkout.setDiscountText} onToggleMode={checkout.toggleDiscountMode} inputRef={discountRef} />
        <Box label="Frete"><Value value={formatCurrency(checkout.shippingValue)} /></Box>
        {installments.hasCash && (
          <>
            <Box label="Recebido em dinheiro">
              <input inputMode="decimal" placeholder="Valor exato" value={installments.receivedText} aria-label="Recebido em dinheiro"
                onChange={(event) => installments.setReceivedText(event.target.value)} className={POS_FIELD} />
            </Box>
            <Box label="Troco"><Value value={formatCurrency(installments.change)} tone={installments.change > 0 ? "text-green-700" : "text-slate-900"} /></Box>
          </>
        )}
        <Box label="Total da venda"><Value value={formatCurrency(checkout.total)} /></Box>
      </div>
    </section>
  );
}

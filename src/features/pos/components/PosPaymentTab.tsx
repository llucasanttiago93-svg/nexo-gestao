import type { RefObject } from "react";

import { PosFinishDialog } from "@/features/pos/components/PosFinishDialog";
import { PosMoneyDiscountField } from "@/features/pos/components/PosMoneyDiscountField";
import { PosInstallmentsSection } from "@/features/pos/components/PosInstallmentsSection";
import { PosPaymentTotals } from "@/features/pos/components/PosPaymentTotals";
import { PosShippingSection } from "@/features/pos/components/PosShippingSection";

import type { PosSale } from "@/features/pos/hooks/usePosSale";

interface PosPaymentTabProps {
  sale: PosSale;
  discountRef: RefObject<HTMLInputElement | null>;
}

/** Observação do pedido (fechada num link; abre sozinha se já tem). */
function OrderNotes({ notes, onChange }: { notes: string; onChange: (value: string) => void }) {
  return (
    <details open={Boolean(notes)} className="rounded-lg border border-slate-200 px-3 py-2">
      <summary className="cursor-pointer text-sm font-medium text-blue-700">+ Observação do pedido</summary>
      <textarea aria-label="Observação do pedido" rows={2} value={notes} onChange={(event) => onChange(event.target.value)}
        placeholder="Ex.: entregar depois das 14h, embrulhar para presente"
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
    </details>
  );
}

/** Aba Pagamento (como no Bling): frete e desconto numa linha, a conta, as parcelas e finalizar. */
export function PosPaymentTab({ sale, discountRef }: PosPaymentTabProps) {
  const { checkout, cart } = sale;
  const customerZip = sale.customers.find((customer) => customer.id === checkout.customerId)?.zipCode ?? "";

  return (
    <div className="space-y-4 @container">
      <PosShippingSection shipping={checkout.shipping} items={cart.items} customerZip={customerZip}
        sideField={<PosMoneyDiscountField id="pos-discount" label="Desconto (F4)" value={checkout.discountText} mode={checkout.discountMode}
          onChange={checkout.setDiscountText} onToggleMode={checkout.toggleDiscountMode} inputRef={discountRef} />} />
      <PosPaymentTotals checkout={checkout} subtotal={cart.subtotal} />
      <PosInstallmentsSection installments={checkout.installments} total={checkout.total} />
      <OrderNotes notes={checkout.notes} onChange={checkout.setNotes} />
      {checkout.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{checkout.error}</p>}
      <button type="button" onClick={sale.finish} disabled={!sale.canSell}
        className="h-12 w-full rounded-xl bg-green-600 text-base font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
        {checkout.isFinishing ? "Finalizando..." : "Finalizar venda (F9)"}
      </button>
      <PosFinishDialog dialog={sale.finishDialog} total={checkout.total} />
    </div>
  );
}

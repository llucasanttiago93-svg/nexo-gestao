import type { RefObject } from "react";

import { PosChosenPayment, PosMethodPicker } from "@/features/pos/components/PosPaymentMethods";
import { PosShippingField } from "@/features/pos/components/PosShippingField";
import { POS_FIELD } from "@/features/pos/components/pos.styles";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosPaymentTabProps {
  checkout: PosCheckout;
  items: OrderCreateItem[];
  customerZip: string;
  discountRef: RefObject<HTMLInputElement | null>;
}

function StepTitle({ number, children }: { number: number; children: string }) {
  return (
    <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-600 text-xs text-white">{number}</span>
      {children}
    </h3>
  );
}

/** Passo 1 já feito: mostra a entrega escolhida e deixa voltar. */
function DeliveryDone({ checkout }: { checkout: PosCheckout }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">
      <span>Entrega: <strong>{checkout.shipping > 0 ? `frete de ${formatCurrency(checkout.shipping)}` : "retira na loja"}</strong></span>
      <button type="button" onClick={() => checkout.setPaymentStep("delivery")} className="font-medium text-blue-700 hover:underline">Mudar</button>
    </div>
  );
}

/** Desconto fechado num link; F4 abre e coloca o cursor no campo. */
function DiscountField({ checkout, discountRef }: Pick<PosPaymentTabProps, "checkout" | "discountRef">) {
  if (!checkout.discountOpen && !checkout.discountText) {
    return (
      <button type="button" onClick={() => checkout.setDiscountOpen(true)} className="text-sm font-medium text-blue-700 hover:underline">
        + Dar desconto <span className="font-normal text-slate-400">(F4)</span>
      </button>
    );
  }
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-slate-700">Desconto</span>
      <div className="flex gap-2">
        <input ref={discountRef} autoFocus inputMode="decimal" placeholder="0" aria-label="Desconto" value={checkout.discountText}
          onChange={(event) => checkout.setDiscountText(event.target.value)} className={POS_FIELD} />
        <div className="flex shrink-0 overflow-hidden rounded-lg border border-slate-200">
          {(["value", "percent"] as const).map((mode) => (
            <button key={mode} type="button" aria-pressed={checkout.discountMode === mode} onClick={() => checkout.setDiscountMode(mode)}
              className={`w-11 text-sm font-medium ${checkout.discountMode === mode ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>
              {mode === "value" ? "R$" : "%"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Aba Pagamento, passo a passo: 1) como o pedido chega ao cliente (frete); 2) como o cliente paga. */
export function PosPaymentTab({ checkout, items, customerZip, discountRef }: PosPaymentTabProps) {
  if (checkout.paymentStep === "delivery") {
    return (
      <div className="space-y-3">
        <StepTitle number={1}>Como o pedido chega ao cliente?</StepTitle>
        <PosShippingField checkout={checkout} items={items} customerZip={customerZip} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <DeliveryDone checkout={checkout} />
      <StepTitle number={2}>Como o cliente vai pagar?</StepTitle>
      {checkout.methodChosen ? <PosChosenPayment checkout={checkout} /> : <PosMethodPicker onPick={checkout.setMethod} />}
      <DiscountField checkout={checkout} discountRef={discountRef} />
    </div>
  );
}

import type { RefObject } from "react";

import { PosChosenPayment, PosMethodPicker } from "@/features/pos/components/PosPaymentMethods";
import { PosOtherInfo } from "@/features/pos/components/PosOtherInfo";
import { PosPaymentTotals } from "@/features/pos/components/PosPaymentTotals";
import { PosShippingField } from "@/features/pos/components/PosShippingField";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosPaymentTabProps {
  checkout: PosCheckout;
  items: OrderCreateItem[];
  subtotal: number;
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

/** Aba Pagamento, passo a passo: 1) como o pedido chega ao cliente (frete); 2) forma de pagamento, totais e outras informações (como no Bling). */
export function PosPaymentTab({ checkout, items, subtotal, customerZip, discountRef }: PosPaymentTabProps) {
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
      <StepTitle number={2}>Forma de pagamento</StepTitle>
      {checkout.methodChosen ? <PosChosenPayment checkout={checkout} /> : <PosMethodPicker onPick={checkout.setMethod} />}
      <PosPaymentTotals checkout={checkout} subtotal={subtotal} discountRef={discountRef} />
      <PosOtherInfo checkout={checkout} />
    </div>
  );
}

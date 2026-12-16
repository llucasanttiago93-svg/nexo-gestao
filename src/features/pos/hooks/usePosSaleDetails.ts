import { useState } from "react";

import { ON_ACCOUNT_DEFAULT_DAYS } from "@/features/pos/pos.constants";
import { addDaysIso } from "@/features/pos/pos.rules";

import type { ReservedItem } from "@/features/pos/pos.reopen.rules";

/** Pedido em aberto reaberto no PDV. */
export interface EditingOrder {
  orderId: string;
  orderNumber: number;
  /** Itens gravados no pedido (já saíram do estoque). */
  items: ReservedItem[];
}

/** Venda nova começa como loja física. */
const DEFAULT_CHANNEL = "store";

/** Valor em reais como se digita no campo ("12,50"); zero fica vazio. */
export const toMoneyText = (value: number) => (value > 0 ? value.toFixed(2).replace(".", ",") : "");

/** Pagamento passo a passo: 1) entrega (frete), 2) forma de pagamento (clicar para escolher). */
export type PaymentStep = "delivery" | "method";

function usePaymentSteps() {
  const [paymentStep, setPaymentStep] = useState<PaymentStep>("delivery");
  const [methodChosen, setMethodChosen] = useState(false);
  const [discountOpen, setDiscountOpen] = useState(false);
  return {
    paymentStep, setPaymentStep, methodChosen, setMethodChosen, discountOpen, setDiscountOpen,
    resetSteps: () => {
      setPaymentStep("delivery");
      setMethodChosen(false);
      setDiscountOpen(false);
    },
  };
}

/** Cliente, canal, frete, observação, vencimento do fiado e o pedido reaberto (se houver). */
export function usePosSaleDetails() {
  const [customerId, setCustomerId] = useState("");
  const [salesChannel, setSalesChannel] = useState(DEFAULT_CHANNEL);
  const [shippingText, setShippingText] = useState("");
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState(() => addDaysIso(new Date(), ON_ACCOUNT_DEFAULT_DAYS));
  const [editing, setEditing] = useState<EditingOrder | null>(null);
  const steps = usePaymentSteps();

  return {
    customerId, setCustomerId, salesChannel, setSalesChannel, notes, setNotes, dueDate, setDueDate,
    shippingText, setShippingText, editing, setEditing, ...steps,
    /** Frete escolhido no "Calcular frete". */
    chooseShipping: (value: number) => setShippingText(toMoneyText(value)),
    reset: () => {
      setCustomerId("");
      setSalesChannel(DEFAULT_CHANNEL);
      setShippingText("");
      setNotes("");
      setDueDate(addDaysIso(new Date(), ON_ACCOUNT_DEFAULT_DAYS));
      setEditing(null);
      steps.resetSteps();
    },
  };
}

export type PosSaleDetails = ReturnType<typeof usePosSaleDetails>;

import { useState } from "react";

import { useRegisterReturnMutation } from "@/features/returns/hooks/returns.queries";
import { estimateReturnAmount, getReturnableQuantities, validateReturn } from "@/features/returns/returns.rules";
import { getErrorMessage } from "@/utils/errors";

import type { OrderDetails } from "@/features/orders/orders.types";
import type { OrderReturn, RefundMethod } from "@/features/returns/returns.types";

/** Formulário de devolução: quantidades por item, como devolve o dinheiro e o motivo. */
export function useReturnForm(order: OrderDetails, returns: OrderReturn[], onDone: () => void) {
  const mutation = useRegisterReturnMutation();
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [refundMethod, setRefundMethod] = useState<RefundMethod>(order.paymentStatus === "paid" ? "cash" : "none");
  const [reason, setReason] = useState("");
  const [problem, setProblem] = useState<string | null>(null);

  const returnable = getReturnableQuantities(order.items, returns);
  const amount = estimateReturnAmount(order.items, quantities, order);

  function submit() {
    const found = validateReturn({ quantities, returnable, refundMethod, paymentStatus: order.paymentStatus });
    setProblem(found);
    if (found) return;
    mutation.mutate(
      {
        orderId: order.id,
        items: Object.entries(quantities).map(([orderItemId, quantity]) => ({ orderItemId, quantity })),
        refundMethod,
        reason,
      },
      { onSuccess: onDone },
    );
  }

  return {
    returnable,
    quantities,
    setQuantity: (id: string, quantity: number) => setQuantities((current) => ({ ...current, [id]: quantity })),
    returnAll: () => setQuantities(Object.fromEntries(returnable)),
    refundMethod, setRefundMethod,
    canRefund: order.paymentStatus === "paid",
    reason, setReason,
    amount,
    submit,
    isSaving: mutation.isPending,
    error: problem ?? (mutation.error ? getErrorMessage(mutation.error, "Não foi possível registrar a devolução.") : null),
  };
}

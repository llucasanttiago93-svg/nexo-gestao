import { useState } from "react";

import { useSavePaymentFeesMutation } from "@/features/payment-fees/hooks/payment-fees.mutations";
import { usePaymentFeesQuery } from "@/features/payment-fees/hooks/payment-fees.queries";
import { PAYMENT_METHOD_OPTIONS } from "@/features/orders/orders.constants";
import { getErrorMessage } from "@/utils/errors";

import type { PaymentFee } from "@/features/payment-fees/payment-fees.types";

/** Uma linha por forma de pagamento, com o que já foi salvo (ou zero). */
export function usePaymentFeesForm() {
  const query = usePaymentFeesQuery();
  const mutation = useSavePaymentFeesMutation();
  // O que a pessoa digitou; o que não foi mexido vem do que está salvo.
  const [edited, setEdited] = useState<Record<string, PaymentFee>>({});
  const saved = new Map((query.data ?? []).map((fee) => [fee.method, fee]));
  const fees = PAYMENT_METHOD_OPTIONS.map(
    (option) => edited[option.value] ?? saved.get(option.value) ?? { method: option.value, percent: 0, fixed: 0 },
  );

  // Só há o que salvar se alguma taxa ficou diferente da salva.
  const changed = Object.values(edited).some((fee) => {
    const before = saved.get(fee.method) ?? { percent: 0, fixed: 0 };
    return Number(fee.percent) !== Number(before.percent) || Number(fee.fixed) !== Number(before.fixed);
  });

  function change(method: string, field: "percent" | "fixed", text: string) {
    const value = Number(text.replace(",", "."));
    const current = fees.find((fee) => fee.method === method);
    if (!current) return;
    setEdited((all) => ({ ...all, [method]: { ...current, [field]: Number.isFinite(value) ? value : 0 } }));
    mutation.reset();
  }

  return {
    query,
    fees,
    change,
    changed,
    save: () => {
      if (!changed) return;
      mutation.mutate(fees, { onSuccess: () => setEdited({}) });
    },
    isSaving: mutation.isPending,
    saved: mutation.isSuccess,
    error: mutation.isError ? getErrorMessage(mutation.error, "Não foi possível salvar as taxas.") : null,
  };
}

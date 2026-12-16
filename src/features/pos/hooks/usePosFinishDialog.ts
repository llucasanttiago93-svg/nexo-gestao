import { useState } from "react";

import { defaultFinishStatus, type FinishStatus } from "@/features/pos/pos.status.rules";

import type { ShippingMode } from "@/features/orders/orders.types";

interface FinishDialogOptions {
  shippingMode: ShippingMode;
  shipping: number;
  /** Finaliza com a situação escolhida. */
  onConfirm: (status: FinishStatus) => void;
}

/** Janela "Finalizar venda": escolher a situação do pedido antes de gravar. */
export function usePosFinishDialog({ shippingMode, shipping, onConfirm }: FinishDialogOptions) {
  const [status, setStatus] = useState<FinishStatus | null>(null);

  return {
    open: status !== null,
    status: status ?? "completed",
    /** Abre já com a situação mais provável marcada (não mexe se já está aberta). */
    show: () => setStatus((current) => current ?? defaultFinishStatus(shippingMode, shipping)),
    choose: setStatus,
    close: () => setStatus(null),
    confirm: () => {
      if (!status) return;
      setStatus(null);
      onConfirm(status);
    },
  };
}

export type PosFinishDialog = ReturnType<typeof usePosFinishDialog>;

import { useState } from "react";

import { usePosShipping } from "@/features/pos/hooks/usePosShipping";

import type { ReservedItem } from "@/features/pos/pos.reopen.rules";

/** Pedido em aberto reaberto no PDV. */
export interface EditingOrder {
  orderId: string;
  orderNumber: number;
  /** Itens gravados no pedido (já saíram do estoque). */
  items: ReservedItem[];
}

/**
 * Cliente, frete, observação e o pedido reaberto (se houver).
 * Venda do PDV é sempre "Loja física"; pedido reaberto mantém o canal dele (site, WhatsApp...).
 */
export function usePosSaleDetails() {
  const [customerId, setCustomerId] = useState("");
  const [notes, setNotes] = useState("");
  const [editing, setEditing] = useState<EditingOrder | null>(null);
  const shipping = usePosShipping();

  return {
    customerId, setCustomerId, notes, setNotes, editing, setEditing, shipping,
    reset: () => {
      setCustomerId("");
      setNotes("");
      setEditing(null);
      shipping.reset();
    },
  };
}

export type PosSaleDetails = ReturnType<typeof usePosSaleDetails>;

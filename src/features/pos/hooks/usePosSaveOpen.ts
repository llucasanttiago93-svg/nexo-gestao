import { useState } from "react";

import { useSaveOpenOrderMutation } from "@/features/orders/hooks/orders.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { OrderCreateItem, SavedOpenOrder } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

/** Pedido salvo em aberto: `updated` = era um pedido reaberto. */
export interface SavedNotice extends SavedOpenOrder {
  updated: boolean;
}

/** "Deixar em aberto": grava o pedido sem receber (estoque sai na hora) e limpa o caixa para a próxima venda. */
export function usePosSaveOpen(cart: { items: OrderCreateItem[]; subtotal: number }, checkout: PosCheckout) {
  const mutation = useSaveOpenOrderMutation();
  const [saved, setSaved] = useState<SavedNotice | null>(null);

  async function save() {
    const result = await mutation.mutateAsync({
      orderId: checkout.editing?.orderId ?? null,
      customerId: checkout.customerId || null,
      items: cart.items.map(({ productId, quantity, unitPrice, discount }) => ({ productId, quantity, unitPrice, discount: discount ?? 0 })),
      discount: checkout.discount,
      shipping: checkout.shippingValue,
      shippingDetails: checkout.shipping.details,
      notes: checkout.notes.trim() || null,
      // Venda nova do PDV é da loja física; pedido reaberto mantém o canal dele.
      salesChannel: checkout.editing ? null : "store",
      subtotal: cart.subtotal,
    });
    setSaved({ ...result, updated: Boolean(checkout.editing) });
    checkout.cancelSale();
  }

  return {
    /** true = salvo; o erro aparece em `error`. */
    save: () => save().then(() => true, () => false),
    isSaving: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível salvar o pedido.") : null,
    saved,
    dismiss: () => setSaved(null),
    clearError: () => mutation.reset(),
  };
}

import { useState } from "react";

import { useLinePricing } from "@/features/pos/hooks/useLinePricing";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosCartState } from "@/features/pos/hooks/usePosCart";

/** Clicar num item da venda abre a janela para mudar quantidade, valor unitário e desconto (ou tirar o item). */
export function usePosItemEditor(cart: PosCartState) {
  const [item, setItem] = useState<OrderCreateItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const pricing = useLinePricing();
  const close = () => setItem(null);

  return {
    item,
    quantity,
    setQuantity,
    pricing,
    stock: item ? cart.stockOf(item.productId) : 1,
    open: (next: OrderCreateItem) => {
      setItem(next);
      setQuantity(next.quantity);
      pricing.load(next.unitPrice, next.discount ?? 0);
    },
    close,
    save: () => {
      if (!item) return;
      cart.updateItem(item.productId, { quantity, ...pricing.resolve(quantity) });
      close();
    },
    remove: () => {
      if (item) cart.removeItem(item.productId);
      close();
    },
  };
}

export type PosItemEditor = ReturnType<typeof usePosItemEditor>;

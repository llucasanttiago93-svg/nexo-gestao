import { useMemo, useState } from "react";

import { useOrderCreateDataQuery } from "@/features/orders/hooks/orders.queries";
import { usePosCart } from "@/features/pos/hooks/usePosCart";
import { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";
import { usePosProductPicker } from "@/features/pos/hooks/usePosProductPicker";
import { usePosReopen } from "@/features/pos/hooks/usePosReopen";
import { usePosSaleDetails } from "@/features/pos/hooks/usePosSaleDetails";
import { usePosSaveOpen } from "@/features/pos/hooks/usePosSaveOpen";
import { withReservedStock } from "@/features/orders/orders.edit.rules";
import { getNextAction } from "@/features/pos/pos.steps.rules";

import type { PosTab } from "@/features/pos/pos.types";

const NO_ITEMS: never[] = [];

/** Venda atual do caixa: abas, carrinho, pagamento passo a passo, salvar em aberto e reabrir pedido. */
export function usePosSale(sessionId: string) {
  const dataQuery = useOrderCreateDataQuery();
  const rawProducts = dataQuery.data?.products ?? NO_ITEMS;
  const details = usePosSaleDetails();
  const reserved = details.editing?.items ?? NO_ITEMS;
  // Pedido reaberto: o que ele já tirou do estoque volta a contar como disponível.
  const products = useMemo(() => withReservedStock(rawProducts, reserved), [rawProducts, reserved]);
  const cart = usePosCart(products);
  const picker = usePosProductPicker(cart);
  const checkout = usePosCheckout(cart, sessionId, details);
  const saveOpen = usePosSaveOpen(cart, checkout);
  const reopen = usePosReopen({ products: rawProducts, checkout, loadCart: cart.load });
  const [tab, setTab] = useState<PosTab>("product");

  const customers = dataQuery.data?.customers ?? NO_ITEMS;
  const busy = checkout.isFinishing || saveOpen.isSaving;
  const canSell = cart.items.length > 0 && !busy;
  const customerName = customers.find((customer) => customer.id === checkout.customerId)?.name ?? null;
  const nextAction = getNextAction({ tab, paymentStep: checkout.paymentStep, methodChosen: checkout.methodChosen });
  const backToStart = (done: boolean) => { if (done) setTab("product"); };

  /** Botão principal e F9: anda um passo (pagamento → entrega → forma) ou finaliza. */
  function advance() {
    if (!canSell) return;
    if (nextAction === "go_to_payment") setTab("payment");
    else if (nextAction === "continue_to_method") checkout.setPaymentStep("method");
    else if (nextAction === "finish") void checkout.finish(customerName).then(backToStart);
  }

  return {
    dataQuery,
    customers,
    cart,
    picker,
    checkout,
    saveOpen: { ...saveOpen, save: () => void saveOpen.save().then(backToStart) },
    reopen: { ...reopen, reopen: (orderId: string) => { setTab("product"); void reopen.reopen(orderId); } },
    tab,
    setTab,
    hasItems: cart.items.length > 0,
    canSell,
    customerName,
    nextAction,
    advance,
  };
}

export type PosSale = ReturnType<typeof usePosSale>;

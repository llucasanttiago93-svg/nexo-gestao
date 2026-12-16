import { useState } from "react";

import { queryClient } from "@/lib/queryClient";
import { ordersQueryKeys } from "@/features/orders/hooks/orders.keys";
import { canEditOpenOrder } from "@/features/orders/orders.rules";
import { getOrderDetails } from "@/features/orders/services/orders.read.service";
import { toMoneyText } from "@/features/pos/hooks/usePosSaleDetails";
import { withReservedStock } from "@/features/orders/orders.edit.rules";
import { buildCartFromOrder } from "@/features/pos/pos.reopen.rules";
import { getErrorMessage } from "@/utils/errors";

import type { OrderCreateItem } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";
import type { PosProduct } from "@/features/pos/pos.types";

interface ReopenDeps {
  /** Produtos à venda (estoque de agora, sem o que o pedido já tirou). */
  products: PosProduct[];
  checkout: PosCheckout;
  loadCart: (items: OrderCreateItem[]) => void;
}

/** Reabre no PDV um pedido em aberto: produtos, cliente, canal, frete, desconto e observação. */
export function usePosReopen({ products, checkout, loadCart }: ReopenDeps) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState<string[]>([]);

  async function reopen(orderId: string) {
    setLoadingId(orderId);
    setError(null);
    try {
      const order = await queryClient.fetchQuery({ queryKey: ordersQueryKeys.details(orderId), queryFn: () => getOrderDetails(orderId), staleTime: 0 });
      if (!canEditOpenOrder(order)) throw new Error("Este pedido já recebeu pagamento ou já saiu. Abra pela tela de Pedidos.");
      const cart = buildCartFromOrder(order.items, withReservedStock(products, order.items));
      checkout.cancelSale();
      loadCart(cart.items);
      checkout.setCustomerId(order.customerId ?? "");
      checkout.setSalesChannel(order.salesChannel ?? "");
      checkout.setShippingText(toMoneyText(order.shipping));
      checkout.setDiscountText(toMoneyText(order.discount));
      checkout.setNotes(order.notes ?? "");
      checkout.setEditing({ orderId: order.id, orderNumber: order.orderNumber, items: order.items });
      setMissing(cart.missing);
    } catch (problem) {
      setError(getErrorMessage(problem, "Não foi possível abrir este pedido."));
    } finally {
      setLoadingId(null);
    }
  }

  return { reopen, loadingId, error, missing, dismiss: () => { setError(null); setMissing([]); } };
}

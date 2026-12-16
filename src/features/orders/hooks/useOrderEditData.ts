import { useMemo } from "react";

import { useOrderCreateDataQuery, useOrderDetailsQuery } from "@/features/orders/hooks/orders.queries";
import { toOrderCopy } from "@/features/orders/orders.copy.rules";
import { withReservedStock } from "@/features/orders/orders.edit.rules";
import { canEditOpenOrder } from "@/features/orders/orders.rules";

import type { OrderEditTarget } from "@/features/orders/hooks/useOrderCreateForm";
import type { OrderCreateData } from "@/features/orders/orders.types";

/** Pedido em aberto + clientes e produtos para a tela de editar (o que o pedido tirou do estoque volta a contar). */
export function useOrderEditData(orderId: string | undefined) {
  const orderQuery = useOrderDetailsQuery(orderId);
  const dataQuery = useOrderCreateDataQuery();
  const order = orderQuery.data;
  const formData = dataQuery.data;

  const prepared = useMemo(() => {
    if (!order || !formData) return null;
    const data: OrderCreateData = { ...formData, products: withReservedStock(formData.products, order.items) };
    const edit: OrderEditTarget = { orderId: order.id, orderNumber: order.orderNumber, start: toOrderCopy(order), salesChannel: order.salesChannel };
    return { data, edit, editable: canEditOpenOrder(order) };
  }, [order, formData]);

  return {
    isLoading: orderQuery.isLoading || dataQuery.isLoading,
    error: orderQuery.error ?? dataQuery.error,
    retry: () => { void orderQuery.refetch(); void dataQuery.refetch(); },
    orderNumber: order?.orderNumber ?? null,
    prepared,
  };
}

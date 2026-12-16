import { getTenantScope } from "@/features/organization/services/organization.service";
import { callSaveOpenOrder, findEditableOpenOrders } from "@/features/orders/repositories/open-orders.repository";
import { getOpenOrderError } from "@/features/orders/orders.rules";

import type { Order, SaveOpenOrderParams, SavedOpenOrder } from "@/features/orders/orders.types";

/** Quantos pedidos em aberto mostrar para reabrir. */
const OPEN_ORDERS_LIMIT = 50;

/** Pedidos em aberto sem nada recebido: os que dá para reabrir e mudar. */
export async function getEditableOpenOrders(): Promise<Order[]> {
  return findEditableOpenOrders(await getTenantScope(), OPEN_ORDERS_LIMIT);
}

export interface SaveOpenOrderInput extends SaveOpenOrderParams {
  /** Soma dos produtos, para conferir o desconto antes de mandar ao banco. */
  subtotal: number;
}

/** Salva o pedido em aberto (novo ou de novo). Preços, estoque e totais são conferidos no banco. */
export async function saveOpenOrder({ subtotal, ...params }: SaveOpenOrderInput): Promise<SavedOpenOrder> {
  const problem = getOpenOrderError({ itemsCount: params.items.length, subtotal, discount: params.discount, shipping: params.shipping });
  if (problem) throw new Error(problem);
  return callSaveOpenOrder(params);
}

import { getTenantScope } from "@/features/organization/services/organization.service";
import { findOrderCustomers, findSellableProducts } from "@/features/orders/repositories/order-form-data.repository";
import {
  findOrderById,
  findOrderItems,
  findOrdersPage,
} from "@/features/orders/repositories/orders.repository";
import {
  buildPagination,
  resolvePageWindow,
} from "@/utils/pagination";

import type {
  GetOrdersParams,
  Order,
  OrderCreateData,
  OrderDetails,
  OrdersResult,
} from "@/features/orders/orders.types";

/** A busca só filtra por número do pedido; texto não numérico é ignorado. */
function parseOrderNumber(search?: string): number | undefined {
  const term = search?.trim();

  return term && /^\d+$/.test(term) ? Number(term) : undefined;
}

export async function getOrders(
  params: GetOrdersParams = {},
): Promise<OrdersResult> {
  const scope = await getTenantScope();
  const window = resolvePageWindow(params.page, params.pageSize);

  const { orders, total } = await findOrdersPage(scope, window, {
    orderNumber: parseOrderNumber(params.search),
    status: params.status,
    paymentStatus: params.paymentStatus,
  });

  return { orders, ...buildPagination(total, window) };
}

export async function getOrder(orderId: string): Promise<Order> {
  return findOrderById(await getTenantScope(), orderId);
}

export async function getOrderDetails(orderId: string): Promise<OrderDetails> {
  const order = await findOrderById(await getTenantScope(), orderId);
  const items = await findOrderItems(orderId);

  return { ...order, items };
}

/** Clientes e produtos usados na tela de novo pedido. */
export async function getOrderCreateData(): Promise<OrderCreateData> {
  const scope = await getTenantScope();

  const [customers, products] = await Promise.all([
    findOrderCustomers(scope),
    findSellableProducts(scope),
  ]);

  return { customers, products };
}

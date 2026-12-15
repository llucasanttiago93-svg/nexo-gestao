import { getCustomers } from "@/features/customers/services/customers.service";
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
import { getDatePeriodRange } from "@/utils/date-range";

import type {
  GetOrdersParams,
  Order,
  OrderCreateData,
  OrderDetails,
  OrdersResult,
} from "@/features/orders/orders.types";

/** Número digitado = busca pelo número do pedido. */
function parseOrderNumber(search?: string): number | undefined {
  const term = search?.trim();
  return term && /^\d+$/.test(term) ? Number(term) : undefined;
}

/** Texto digitado = busca pelo nome, telefone ou documento do cliente (até 100 clientes). */
async function findCustomerIds(search?: string): Promise<string[] | undefined> {
  const term = search?.trim();
  if (!term || parseOrderNumber(term) !== undefined) return undefined;
  const { customers } = await getCustomers({ search: term, pageSize: 100 });
  return customers.map((customer) => customer.id);
}

export async function getOrders(
  params: GetOrdersParams = {},
): Promise<OrdersResult> {
  const scope = await getTenantScope();
  const window = resolvePageWindow(params.page, params.pageSize);
  const customerIds = await findCustomerIds(params.search);
  if (customerIds?.length === 0) return { orders: [], ...buildPagination(0, window) };
  const range = getDatePeriodRange(params.period ?? { kind: "all" });

  const { orders, total } = await findOrdersPage(scope, window, {
    orderNumber: parseOrderNumber(params.search),
    customerIds,
    createdFrom: range?.start,
    createdTo: range?.end,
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

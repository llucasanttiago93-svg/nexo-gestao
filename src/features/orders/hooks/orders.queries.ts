import { useQuery } from "@tanstack/react-query";

import { ordersQueryKeys } from "@/features/orders/hooks/orders.keys";
import {
  getOrder,
  getOrderCreateData,
  getOrderDetails,
  getOrders,
} from "@/features/orders/services/orders.read.service";
import { getEditableOpenOrders } from "@/features/orders/services/orders.open.service";
import { getCustomerOrderHistory } from "@/features/orders/services/orders.history.service";

import type { GetOrdersParams } from "@/features/orders/orders.types";

export function useOrdersQuery(params: GetOrdersParams = {}) {
  return useQuery({
    queryKey: ordersQueryKeys.list(params),
    queryFn: () => getOrders(params),
    placeholderData: (previousData) => previousData,
  });
}

export function useOrderQuery(id: string | undefined) {
  return useQuery({
    queryKey: ordersQueryKeys.detail(id ?? ""),
    queryFn: () => getOrder(id as string),
    enabled: Boolean(id),
  });
}

export function useOrderDetailsQuery(id: string | undefined) {
  return useQuery({
    queryKey: ordersQueryKeys.details(id ?? ""),
    queryFn: () => getOrderDetails(id as string),
    enabled: Boolean(id),
  });
}

export function useOrderCreateDataQuery() {
  return useQuery({
    queryKey: ordersQueryKeys.createData(),
    queryFn: getOrderCreateData,
    staleTime: 60_000,
  });
}

export function useCustomerOrderHistoryQuery(customerId: string | undefined) {
  return useQuery({
    queryKey: ordersQueryKeys.customerHistory(customerId ?? ""),
    queryFn: () => getCustomerOrderHistory(customerId as string),
    enabled: Boolean(customerId),
  });
}

/** Pedidos em aberto sem nada recebido (para reabrir no PDV). */
export function useEditableOpenOrdersQuery() {
  return useQuery({
    queryKey: ordersQueryKeys.editableOpen(),
    queryFn: getEditableOpenOrders,
  });
}

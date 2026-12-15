import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  mapOrder,
  mapOrderItem,
  ORDER_ITEM_SELECT,
  ORDER_SELECT,
  type OrderItemRow,
  type OrderRow,
} from "@/features/orders/repositories/order.mapper";

import { OPEN_ORDER_STATUSES } from "@/features/orders/orders.constants";

import type { TenantScope } from "@/features/organization/organization.types";
import type {
  GetOrdersParams,
  Order,
  OrderItem,
  OrderStatus,
  PaymentStatus,
} from "@/features/orders/orders.types";
import type { PageWindow } from "@/utils/pagination";

type OrderFilters = Pick<GetOrdersParams, "status" | "paymentStatus"> & {
  orderNumber?: number;
  /** Só pedidos destes clientes (busca por nome). */
  customerIds?: string[];
  createdFrom?: string;
  createdTo?: string;
};

export async function findOrdersPage(
  scope: TenantScope,
  window: PageWindow,
  filters: OrderFilters,
): Promise<{ orders: Order[]; total: number }> {
  let query = supabase
    .from("orders")
    .select(ORDER_SELECT, { count: "exact" })
    .eq("organization_id", scope.organizationId);

  if (filters.orderNumber !== undefined) {
    // O número pode ser o do Nexo ou o do Bling (vendas importadas).
    query = query.or(`order_number.eq.${filters.orderNumber},import_ref.eq."pedido:${filters.orderNumber}"`);
  }

  if (filters.customerIds) query = query.in("customer_id", filters.customerIds);
  if (filters.createdFrom) query = query.gte("created_at", filters.createdFrom);
  if (filters.createdTo) query = query.lt("created_at", filters.createdTo);

  if (filters.status === "open") {
    query = query.in("status", OPEN_ORDER_STATUSES);
  } else if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters.paymentStatus && filters.paymentStatus !== "all") {
    query = query.eq("payment_status", filters.paymentStatus);
  }

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  throwIfError(error, "Não foi possível carregar os pedidos");

  return {
    orders: ((data ?? []) as unknown as OrderRow[]).map(mapOrder),
    total: count ?? 0,
  };
}

export async function findOrderById(
  scope: TenantScope,
  orderId: string,
): Promise<Order> {
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("id", orderId)
    .eq("organization_id", scope.organizationId)
    .single();

  throwIfError(error, "Não foi possível carregar o pedido");

  return mapOrder(data as unknown as OrderRow);
}

export async function findOrderItems(orderId: string): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from("order_items")
    .select(ORDER_ITEM_SELECT)
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  throwIfError(error, "Não foi possível carregar os itens do pedido");

  return ((data ?? []) as OrderItemRow[]).map(mapOrderItem);
}

type OrderStatusFields =
  | { status: OrderStatus }
  | { payment_status: PaymentStatus }
  | { sales_channel: string | null };

export async function updateOrderFields(
  scope: TenantScope,
  orderId: string,
  fields: OrderStatusFields,
  errorMessage: string,
): Promise<void> {
  const { error } = await supabase
    .from("orders")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("id", orderId)
    .eq("organization_id", scope.organizationId);

  throwIfError(error, errorMessage);
}

export interface CreateOrderRpcParams {
  customerId: string;
  items: Array<{ productId: string; quantity: number }>;
  discount: number;
  shipping: number;
  paymentMethod: string | null;
  notes: string;
}

/**
 * Função do banco que grava pedido + itens numa transação,
 * baixa o estoque e gera a conta a receber.
 */
export async function createOrderWithItems(
  params: CreateOrderRpcParams,
): Promise<string | null> {
  const { data, error } = await supabase.rpc("create_order_with_items", {
    p_customer_id: params.customerId,
    p_items: params.items,
    p_discount: params.discount,
    p_shipping: params.shipping,
    p_payment_method: params.paymentMethod,
    p_notes: params.notes,
  });

  throwIfError(error, "Não foi possível criar o pedido");

  return (data as string | null) ?? null;
}

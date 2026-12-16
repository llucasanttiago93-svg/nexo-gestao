import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import { mapOrder, ORDER_SELECT, type OrderRow } from "@/features/orders/repositories/order.mapper";

import type { TenantScope } from "@/features/organization/organization.types";
import type { Order, SaveOpenOrderParams, SavedOpenOrder } from "@/features/orders/orders.types";

/** Pedidos em aberto (ou confirmados) que ainda não receberam nada, do mais novo para o mais antigo. */
export async function findEditableOpenOrders(scope: TenantScope, limit: number): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_SELECT)
    .eq("organization_id", scope.organizationId)
    .in("status", ["pending", "confirmed"])
    .eq("payment_status", "pending")
    .order("created_at", { ascending: false })
    .limit(limit);

  throwIfError(error, "Não foi possível carregar os pedidos em aberto");

  return ((data ?? []) as unknown as OrderRow[]).map(mapOrder);
}

interface SavedOpenOrderRow {
  order_id: string;
  order_number: number;
  total: number | string;
}

/** Função do banco que cria ou grava de novo o pedido em aberto (migração 057). */
export async function callSaveOpenOrder(params: SaveOpenOrderParams): Promise<SavedOpenOrder> {
  const { data, error } = await supabase.rpc("save_open_order", {
    p_order_id: params.orderId,
    p_customer_id: params.customerId,
    p_items: params.items,
    p_discount: params.discount,
    p_shipping: params.shipping,
    p_notes: params.notes,
    p_sales_channel: params.salesChannel,
    p_payment_method: params.paymentMethod ?? null,
    p_shipping_details: params.shippingDetails ?? null,
  });

  if (error?.code === "PGRST202") {
    throw new SystemError("Salvar pedido em aberto ainda não está pronto nesta conta", "Função save_open_order não existe (migração 057).");
  }

  throwIfError(error, "Não foi possível salvar o pedido");

  const row = data as SavedOpenOrderRow;
  return { orderId: row.order_id, orderNumber: row.order_number, total: Number(row.total) };
}

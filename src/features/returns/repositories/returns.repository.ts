import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import type { OrderReturn, RefundMethod, RegisterReturnInput } from "@/features/returns/returns.types";

interface ReturnRow {
  id: string;
  created_at: string;
  reason: string | null;
  refund_method: RefundMethod;
  amount: number | string;
  order_return_items: {
    order_item_id: string;
    quantity: number;
    unit_price: number | string;
    order_items: { product_name: string } | { product_name: string }[] | null;
  }[];
}

const nameOf = (relation: ReturnRow["order_return_items"][number]["order_items"]) =>
  (Array.isArray(relation) ? relation[0]?.product_name : relation?.product_name) ?? "Produto";

function mapReturn(row: ReturnRow): OrderReturn {
  return {
    id: row.id,
    createdAt: row.created_at,
    reason: row.reason,
    refundMethod: row.refund_method,
    amount: Number(row.amount),
    items: row.order_return_items.map((item) => ({
      orderItemId: item.order_item_id,
      productName: nameOf(item.order_items),
      quantity: item.quantity,
      unitPrice: Number(item.unit_price),
    })),
  };
}

const MISSING = new Set(["42P01", "PGRST200", "PGRST202", "PGRST205"]);

/** Devoluções de um pedido, da mais nova para a mais antiga. */
export async function findOrderReturns(organizationId: string, orderId: string): Promise<OrderReturn[]> {
  const { data, error } = await supabase
    .from("order_returns")
    .select("id, created_at, reason, refund_method, amount, order_return_items(order_item_id, quantity, unit_price, order_items(product_name))")
    .eq("organization_id", organizationId)
    .eq("order_id", orderId)
    .order("created_at", { ascending: false });

  if (error && MISSING.has(error.code)) {
    throw new SystemError("Devoluções ainda não estão prontas nesta conta", "Tabela order_returns não existe (migração 037).");
  }
  throwIfError(error, "Não foi possível carregar as devoluções");
  return ((data ?? []) as unknown as ReturnRow[]).map(mapReturn);
}

/** Função do banco que faz a devolução inteira numa transação (migração 037). */
export async function callRegisterReturn(input: RegisterReturnInput): Promise<number> {
  const { data, error } = await supabase.rpc("register_order_return", {
    p_order_id: input.orderId,
    p_items: input.items.map((item) => ({ order_item_id: item.orderItemId, quantity: item.quantity })),
    p_refund_method: input.refundMethod,
    p_reason: input.reason,
  });

  if (error && MISSING.has(error.code)) {
    throw new SystemError("Devoluções ainda não estão prontas nesta conta", "Função register_order_return não existe (migração 037).");
  }
  throwIfError(error, "Não foi possível registrar a devolução");
  return Number((data as { amount: number | string }).amount);
}

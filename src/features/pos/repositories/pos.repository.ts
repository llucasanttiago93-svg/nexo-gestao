import { supabase } from "@/lib/supabase";
import { throwIfError } from "@/lib/database-error";
import { SystemError } from "@/utils/errors";

import type { PosSaleInput, PosSaleResult } from "@/features/pos/pos.types";

interface PosSaleRow {
  order_id: string;
  order_number: number;
  total: number | string;
}

/** Função do banco que faz a venda inteira numa transação (migração 057). */
export async function callFinishPosSale(input: PosSaleInput): Promise<PosSaleResult> {
  const { data, error } = await supabase.rpc("finish_pos_sale", {
    p_session_id: input.sessionId,
    p_items: input.items,
    p_payments: input.payments.map((payment) => ({ method: payment.method, amount: payment.amount, due_date: payment.dueDate, notes: payment.notes || null })),
    p_customer_id: input.customerId,
    p_discount: input.discount,
    p_notes: input.notes,
    p_due_date: null,
    p_shipping: input.shipping,
    p_order_id: input.orderId,
    p_sales_channel: input.salesChannel,
    p_shipping_details: input.shippingDetails,
  });

  if (error?.code === "PGRST202") {
    throw new SystemError("O caixa ainda não está pronto nesta conta", "Função finish_pos_sale não existe (migração 057).");
  }

  throwIfError(error, "Não foi possível finalizar a venda");

  const row = data as PosSaleRow;

  return { orderId: row.order_id, orderNumber: row.order_number, total: Number(row.total) };
}

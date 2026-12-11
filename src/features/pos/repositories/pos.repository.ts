import { supabase } from "@/lib/supabase";
import { throwIfError } from "@/lib/database-error";
import { SystemError } from "@/utils/errors";

import type { PosSaleInput, PosSaleResult } from "@/features/pos/pos.types";

interface PosSaleRow {
  order_id: string;
  order_number: number;
  total: number | string;
}

/** Função do banco que faz a venda inteira numa transação (migração 023). */
export async function callCreatePosSale(input: PosSaleInput): Promise<PosSaleResult> {
  const { data, error } = await supabase.rpc("create_pos_sale", {
    p_items: input.items,
    p_payment_method: input.paymentMethod,
    p_customer_id: input.customerId,
    p_discount: input.discount,
  });

  if (error?.code === "PGRST202") {
    throw new SystemError("O PDV ainda não está pronto nesta conta", "Função create_pos_sale não existe (migração 023).");
  }

  throwIfError(error, "Não foi possível finalizar a venda");

  const row = data as PosSaleRow;

  return { orderId: row.order_id, orderNumber: row.order_number, total: Number(row.total) };
}

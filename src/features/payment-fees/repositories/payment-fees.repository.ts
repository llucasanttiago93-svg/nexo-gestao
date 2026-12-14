import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { PaymentFee } from "@/features/payment-fees/payment-fees.types";

interface PaymentFeeRow {
  method: string;
  fee_percent: number | string;
  fee_fixed: number | string;
}

export async function findPaymentFees(organizationId: string): Promise<PaymentFee[]> {
  const { data, error } = await supabase
    .from("payment_method_fees")
    .select("method, fee_percent, fee_fixed")
    .eq("organization_id", organizationId);
  throwIfError(error, "Não foi possível carregar as taxas das formas de pagamento");
  return ((data ?? []) as PaymentFeeRow[]).map((row) => ({ method: row.method, percent: Number(row.fee_percent), fixed: Number(row.fee_fixed) }));
}

export async function savePaymentFees(organizationId: string, fees: PaymentFee[]): Promise<void> {
  const rows = fees.map((fee) => ({ organization_id: organizationId, method: fee.method, fee_percent: fee.percent, fee_fixed: fee.fixed }));
  const { error } = await supabase.from("payment_method_fees").upsert(rows, { onConflict: "organization_id,method" });
  throwIfError(error, "Não foi possível salvar as taxas");
}

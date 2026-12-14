import { callFinishPosSale } from "@/features/pos/repositories/pos.repository";
import { getCreditLimitError } from "@/features/pos/pos.credit.rules";
import { getCheckoutError, settlePayments } from "@/features/pos/pos.rules";
import { getCustomerCredit } from "@/features/pos/services/pos-credit.service";
import { formatMoneyBRL } from "@/utils/decimal";

import type { PosPayment, PosSaleInput, PosSaleResult } from "@/features/pos/pos.types";

export interface FinishPosSaleInput extends Omit<PosSaleInput, "payments"> {
  subtotal: number;
  total: number;
  /** Valores digitados (o dinheiro pode ter troco). */
  entries: PosPayment[];
}

/** Confere a venda e manda para o banco. Preços, estoque e caixa são conferidos lá de novo. */
export async function finishPosSale(input: FinishPosSaleInput): Promise<PosSaleResult> {
  if (input.items.length > 0 && input.total <= 0) {
    throw new Error("O caixa não finaliza venda de valor zero. Diminua o desconto ou registre como pedido.");
  }

  const problem = getCheckoutError({
    itemsCount: input.items.length,
    subtotal: input.subtotal,
    discount: input.discount,
    total: input.total,
    entries: input.entries,
    hasSession: Boolean(input.sessionId),
    hasCustomer: Boolean(input.customerId),
  });
  if (problem) throw new Error(problem);

  const { payments } = settlePayments(input.total, input.entries);
  await assertWithinCreditLimit(input.customerId, payments);
  return callFinishPosSale({ ...input, payments });
}

/** Venda fiado não pode passar do limite do cliente (quando ele tem limite). */
async function assertWithinCreditLimit(customerId: string | null | undefined, payments: PosPayment[]): Promise<void> {
  const onAccount = payments.filter((payment) => payment.method === "on_account").reduce((sum, payment) => sum + payment.amount, 0);
  if (!customerId || onAccount <= 0) return;
  const problem = getCreditLimitError(await getCustomerCredit(customerId), onAccount, formatMoneyBRL);
  if (problem) throw new Error(problem);
}

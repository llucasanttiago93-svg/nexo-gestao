import { callFinishPosSale } from "@/features/pos/repositories/pos.repository";
import { getCreditLimitError, getSavedCreditError } from "@/features/pos/pos.credit.rules";
import { getInstallmentsError, hasMethod } from "@/features/pos/pos.installments.rules";
import { getCheckoutError } from "@/features/pos/pos.rules";
import { getCustomerCredit } from "@/features/pos/services/pos-credit.service";
import { formatMoneyBRL } from "@/utils/decimal";

import type { DraftInstallment, SaleInstallment } from "@/features/pos/pos.installments.rules";
import type { PosSaleInput, PosSaleResult } from "@/features/pos/pos.types";

export interface FinishPosSaleInput extends Omit<PosSaleInput, "payments"> {
  /** Parcelas como estão na tela (a forma pode estar em branco: aí a venda não sai). */
  payments: DraftInstallment[];
  subtotal: number;
  total: number;
  /** Hoje (AAAA-MM-DD), para conferir as datas das parcelas. */
  today: string;
  /** Dinheiro que o cliente deu; null = valor exato. */
  receivedCash: number | null;
}

/** Confere a venda e manda para o banco. Preços, estoque, parcelas e caixa são conferidos lá de novo. */
export async function finishPosSale(input: FinishPosSaleInput): Promise<PosSaleResult> {
  if (input.items.length > 0 && input.total <= 0) {
    throw new Error("O caixa não finaliza venda de valor zero. Diminua o desconto ou registre como pedido.");
  }

  const hasCustomer = Boolean(input.customerId);
  const payments = input.payments.filter(hasMethod);
  const problem =
    getInstallmentsError({ total: input.total, installments: input.payments, today: input.today, hasCustomer, receivedCash: input.receivedCash }) ??
    getCheckoutError({
      itemsCount: input.items.length,
      subtotal: input.subtotal,
      discount: input.discount,
      shipping: input.shipping,
      total: input.total,
      entries: payments,
      hasSession: Boolean(input.sessionId),
      hasCustomer,
    });
  if (problem) throw new Error(problem);

  await assertWithinCreditLimit(input.customerId, payments);
  return callFinishPosSale({ ...input, payments });
}

const sumOf = (payments: SaleInstallment[], method: SaleInstallment["method"]) =>
  payments.filter((payment) => payment.method === method).reduce((sum, payment) => sum + payment.amount, 0);

/** Fiado dentro do limite do cliente e saldo do cliente que ele realmente tem. */
async function assertWithinCreditLimit(customerId: string | null | undefined, payments: SaleInstallment[]): Promise<void> {
  const onAccount = sumOf(payments, "on_account");
  const usingSaved = sumOf(payments, "customer_credit");
  if (!customerId || (onAccount <= 0 && usingSaved <= 0)) return;
  const credit = await getCustomerCredit(customerId);
  const problem = getCreditLimitError(credit, onAccount, formatMoneyBRL) ?? getSavedCreditError(credit.saved, usingSaved, formatMoneyBRL);
  if (problem) throw new Error(problem);
}

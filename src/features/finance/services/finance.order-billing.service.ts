import { getTenantScope } from "@/features/organization/services/organization.service";
import { getOrderBillingError, type OrderBillingInput } from "@/features/finance/finance.billing.rules";
import { callCreateOrderReceivable, findReceivableByOrder } from "@/features/finance/repositories/order-receivable.repository";

import type { AccountReceivable } from "@/features/finance/finance.types";

export async function getOrderReceivable(orderId: string): Promise<AccountReceivable | null> {
  return findReceivableByOrder(await getTenantScope(), orderId);
}

/** Lança a cobrança do pedido no financeiro (contas a receber, com as parcelas). */
export async function createOrderReceivable(input: OrderBillingInput): Promise<string> {
  const problem = getOrderBillingError(input);
  if (problem) throw new Error(problem);
  return callCreateOrderReceivable(input);
}

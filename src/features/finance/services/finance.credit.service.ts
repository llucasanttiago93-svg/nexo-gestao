import { getTenantScope } from "@/features/organization/services/organization.service";
import { getReceivePaymentError, type CreditMovement } from "@/features/finance/finance.credit.rules";
import {
  callAddCustomerCredit,
  callCreditBalance,
  callReceiveCustomerPayment,
  callUseCustomerCredit,
  findCreditMovements,
} from "@/features/finance/repositories/customer-credit.repository";

export interface CustomerCreditInfo {
  balance: number;
  movements: CreditMovement[];
}

export async function getCustomerCreditInfo(customerId: string): Promise<CustomerCreditInfo> {
  const scope = await getTenantScope();
  const [balance, movements] = await Promise.all([callCreditBalance(customerId), findCreditMovements(scope, customerId)]);
  return { balance, movements };
}

export function getCustomerCreditBalance(customerId: string): Promise<number> {
  return callCreditBalance(customerId);
}

/** Cliente pagou: quita da parcela mais antiga; o que sobrar vira crédito. */
export async function receiveCustomerPayment(input: { customerId: string; amount: number; accountId: string; paymentMethod: string | null }) {
  const problem = getReceivePaymentError(input.amount, input.accountId);
  if (problem) throw new Error(problem);
  return callReceiveCustomerPayment(input);
}

export function applyCustomerCredit(customerId: string, receivableId: string | null = null): Promise<number> {
  return callUseCustomerCredit(customerId, receivableId);
}

export async function addCustomerCredit(customerId: string, amount: number, description: string): Promise<number> {
  if (!Number.isFinite(amount) || amount === 0) throw new Error("Digite o valor do crédito.");
  if (!description.trim()) throw new Error("Escreva o motivo (ex.: saldo do sistema antigo).");
  return callAddCustomerCredit(customerId, amount, description.trim());
}

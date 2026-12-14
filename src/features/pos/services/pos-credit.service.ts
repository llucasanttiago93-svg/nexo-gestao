import { getCustomer } from "@/features/customers/services/customers.service";
import { getCustomerCreditBalance } from "@/features/finance/services/finance.credit.service";
import { getCustomerBalance } from "@/features/finance/services/finance.customer.service";

import type { CustomerCredit } from "@/features/pos/pos.credit.rules";

/** Limite de fiado do cliente e quanto ele já deve. */
export async function getCustomerCredit(customerId: string): Promise<CustomerCredit> {
  const [customer, balance, saved] = await Promise.all([getCustomer(customerId), getCustomerBalance(customerId), getCustomerCreditBalance(customerId)]);
  return { limit: customer.creditLimit, open: balance.open, saved };
}

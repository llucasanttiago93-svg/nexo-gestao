import { getTenantScope } from "@/features/organization/services/organization.service";
import { findCustomerInstallments } from "@/features/finance/repositories/customer-balance.repository";
import { summarizeCustomerBalance, type CustomerBalance } from "@/features/finance/finance.customer.rules";
import { getLocalToday } from "@/utils/date-range";

export async function getCustomerBalance(customerId: string): Promise<CustomerBalance> {
  const installments = await findCustomerInstallments(await getTenantScope(), customerId);
  return summarizeCustomerBalance(installments, getLocalToday());
}

import { getTenantScope } from "@/features/organization/services/organization.service";
import { findCustomerInstallments, findOpenInstallmentsWithCustomer } from "@/features/finance/repositories/customer-balance.repository";
import { groupDebtors, type Debtor } from "@/features/finance/finance.debtors.rules";
import { summarizeCustomerBalance, type CustomerBalance } from "@/features/finance/finance.customer.rules";
import { getLocalToday } from "@/utils/date-range";

export async function getCustomerBalance(customerId: string): Promise<CustomerBalance> {
  const installments = await findCustomerInstallments(await getTenantScope(), customerId);
  return summarizeCustomerBalance(installments, getLocalToday());
}

/** Clientes com conta a receber em aberto (fiado, parcelado, boleto...). */
export async function getDebtors(): Promise<Debtor[]> {
  const rows = await findOpenInstallmentsWithCustomer(await getTenantScope());
  return groupDebtors(
    rows.map((row) => {
      const customer = Array.isArray(row.accounts_receivable?.customers) ? row.accounts_receivable?.customers[0] : row.accounts_receivable?.customers;
      return { ...row, customerId: row.accounts_receivable?.customer_id ?? null, name: customer?.name ?? "Sem cliente", phone: customer?.phone ?? null };
    }),
    getLocalToday(),
  );
}

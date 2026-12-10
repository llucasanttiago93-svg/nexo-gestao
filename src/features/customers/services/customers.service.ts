import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { toCustomerPayload } from "@/features/customers/repositories/customer.mapper";
import {
  countCustomerOrders,
  deleteCustomerById,
  findCustomerById,
  findCustomersPage,
  insertCustomer,
  updateCustomerById,
} from "@/features/customers/repositories/customers.repository";
import {
  buildPagination,
  resolvePageWindow,
} from "@/utils/pagination";

import type {
  Customer,
  CustomerInput,
  CustomersResult,
  GetCustomersParams,
} from "@/features/customers/customers.types";

export async function getCustomers(
  params: GetCustomersParams = {},
): Promise<CustomersResult> {
  const organizationId = await getCurrentOrganizationId();
  const window = resolvePageWindow(params.page, params.pageSize);

  const { customers, total } = await findCustomersPage(
    organizationId,
    window,
    params.search?.trim(),
  );

  return { customers, ...buildPagination(total, window) };
}

export async function getCustomer(customerId: string): Promise<Customer> {
  return findCustomerById(await getCurrentOrganizationId(), customerId);
}

export async function createCustomer(
  input: CustomerInput,
): Promise<Customer> {
  const userId = await getCurrentUserId();
  const organizationId = await getCurrentOrganizationId();

  return insertCustomer(
    { userId, organizationId },
    toCustomerPayload(input),
  );
}

export async function updateCustomer(
  customerId: string,
  input: CustomerInput,
): Promise<Customer> {
  return updateCustomerById(
    await getCurrentOrganizationId(),
    customerId,
    toCustomerPayload(input),
  );
}

/** Regra: cliente com pedidos vinculados não pode ser excluído. */
export async function deleteCustomer(customerId: string): Promise<void> {
  const organizationId = await getCurrentOrganizationId();
  const orderCount = await countCustomerOrders(organizationId, customerId);

  if (orderCount > 0) {
    throw new Error(
      "Este cliente possui pedidos vinculados e não pode ser excluído.",
    );
  }

  await deleteCustomerById(organizationId, customerId);
}

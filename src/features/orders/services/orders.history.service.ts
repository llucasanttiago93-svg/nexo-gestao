import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { findCustomerOrders } from "@/features/orders/repositories/customer-orders.repository";
import {
  summarizeCustomerOrders,
  type CustomerOrderSummary,
  type CustomerOrderSummaryRow,
} from "@/features/orders/orders.history.rules";

export interface CustomerOrderHistory {
  summary: CustomerOrderSummary;
  recent: CustomerOrderSummaryRow[];
}

const RECENT_COUNT = 5;

export async function getCustomerOrderHistory(customerId: string): Promise<CustomerOrderHistory> {
  const orders = await findCustomerOrders(await getCurrentOrganizationId(), customerId);
  return { summary: summarizeCustomerOrders(orders), recent: orders.slice(0, RECENT_COUNT) };
}

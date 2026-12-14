import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findCustomerNames,
  findOrderItemsByOrders,
  findReportOrders,
} from "@/features/reports/repositories/report-orders.repository";
import { findProductCategories } from "@/features/reports/repositories/report-products.repository";
import { groupSalesChannels, type SalesChannelReport } from "@/features/reports/reports.channel.rules";
import { getProductCostMap } from "@/features/reports/services/report-sources.service";
import { uniqueIds } from "@/features/reports/services/reports.calculations";
import {
  groupCategorySales,
  groupCustomerSales,
  groupPaymentMethods,
  groupProductSales,
} from "@/features/reports/services/reports.sales.calculations";

import type {
  CategorySalesReport,
  CustomerSalesReport,
  PaymentMethodReport,
  ProductSalesReport,
  ReportFilters,
} from "@/features/reports/reports.types";

export async function getProductSalesReport(filters: ReportFilters): Promise<ProductSalesReport[]> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  if (orders.length === 0) return [];

  const items = await findOrderItemsByOrders(orders.map((order) => order.id));
  if (items.length === 0) return [];

  const costByProduct = await getProductCostMap(uniqueIds(items.map((item) => item.product_id)));

  return groupProductSales(items, costByProduct);
}

export async function getCustomerSalesReport(filters: ReportFilters): Promise<CustomerSalesReport[]> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  const customers = await findCustomerNames(uniqueIds(orders.map((order) => order.customer_id)));
  const customerNames = new Map(customers.map((customer) => [customer.id, customer.name]));

  return groupCustomerSales(orders, customerNames);
}

export async function getCategorySalesReport(filters: ReportFilters): Promise<CategorySalesReport[]> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  if (orders.length === 0) return [];

  const items = await findOrderItemsByOrders(orders.map((order) => order.id));
  const productIds = uniqueIds(items.map((item) => item.product_id));
  if (productIds.length === 0) return [];

  const products = await findProductCategories(productIds);
  const categoryByProduct = new Map(products.map((product) => [product.id, product]));

  return groupCategorySales(items, categoryByProduct);
}

export async function getSalesChannelReport(filters: ReportFilters): Promise<SalesChannelReport[]> {
  return groupSalesChannels(await findReportOrders(await getCurrentOrganizationId(), filters));
}

export async function getPaymentMethodReport(filters: ReportFilters): Promise<PaymentMethodReport[]> {
  return groupPaymentMethods(await findReportOrders(await getCurrentOrganizationId(), filters));
}

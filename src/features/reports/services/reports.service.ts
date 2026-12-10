import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findCompletedMovementsBetween,
  findPayablesCreatedBetween,
} from "@/features/reports/repositories/report-finance.repository";
import {
  findOrderItemsByOrders,
  findReportOrders,
} from "@/features/reports/repositories/report-orders.repository";
import { getOrderPaymentTotals, getProductCostMap } from "@/features/reports/services/report-sources.service";
import {
  buildCashFlowSeries,
  groupRevenueByDay,
  sumBy,
  summarizePayables,
  toNumber,
  uniqueIds,
} from "@/features/reports/services/reports.calculations";
import { calculateCostOfGoods } from "@/features/reports/services/reports.sales.calculations";

import type {
  CashFlowReportPoint,
  DreReport,
  ReportFilters,
  ReportSummary,
  RevenueReportPoint,
} from "@/features/reports/reports.types";

export async function getReportSummary(filters: ReportFilters): Promise<ReportSummary> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  const paymentTotals = await getOrderPaymentTotals(orders.map((order) => order.id));
  const payables = summarizePayables(await findPayablesCreatedBetween(await getCurrentOrganizationId(), filters));
  const received = sumBy(orders, (order) => paymentTotals.get(order.id)?.received ?? 0);

  return {
    revenue: sumBy(orders, (order) => toNumber(order.total)),
    received,
    receivable: sumBy(orders, (order) => paymentTotals.get(order.id)?.receivable ?? 0),
    ...payables,
    result: received - payables.paidExpenses,
  };
}

export async function getRevenueReport(filters: ReportFilters): Promise<RevenueReportPoint[]> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  const paymentTotals = await getOrderPaymentTotals(orders.map((order) => order.id));

  return groupRevenueByDay(orders, paymentTotals);
}

export async function getCashFlowReport(filters: ReportFilters): Promise<CashFlowReportPoint[]> {
  return buildCashFlowSeries(await findCompletedMovementsBetween(await getCurrentOrganizationId(), filters));
}

/** DRE simplificada: receita, custo dos produtos vendidos e despesas pagas. */
export async function getDreReport(filters: ReportFilters): Promise<DreReport> {
  const summary = await getReportSummary(filters);
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  const items = await findOrderItemsByOrders(orders.map((order) => order.id));
  const costByProduct = await getProductCostMap(uniqueIds(items.map((item) => item.product_id)));

  const costOfGoods = calculateCostOfGoods(items, costByProduct);
  const grossProfit = summary.revenue - costOfGoods;
  const operatingExpenses = summary.paidExpenses;

  return {
    revenue: summary.revenue,
    deductions: 0,
    netRevenue: summary.revenue,
    costOfGoods,
    grossProfit,
    operatingExpenses,
    netResult: grossProfit - operatingExpenses,
  };
}

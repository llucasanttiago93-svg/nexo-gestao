import { findExpensesPaidBetween, findPurchasePayableIds } from "@/features/reports/repositories/report-expenses.repository";
import { summarizeExpenses } from "@/features/reports/services/reports.expenses.calculations";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findCompletedMovementsBetween,
  findPayablesDueBetween,
} from "@/features/reports/repositories/report-finance.repository";
import {
  findOrderItemsByOrders,
  findReportOrders,
} from "@/features/reports/repositories/report-orders.repository";
import { findReturnsBetween } from "@/features/reports/repositories/report-returns.repository";
import { getOrderPaymentTotals, getProductCostMap } from "@/features/reports/services/report-sources.service";
import {
  buildCashFlowSeries,
  fillPaidOrders,
  groupRevenueByDay,
  sumBy,
  summarizePayables,
  summarizeReturns,
  toNumber,
  uniqueIds,
} from "@/features/reports/services/reports.calculations";
import { calculateCostOfGoods, paymentParts } from "@/features/reports/services/reports.sales.calculations";
import { estimateFees } from "@/features/payment-fees/payment-fees.rules";
import { getPaymentFees } from "@/features/payment-fees/services/payment-fees.service";

import type {
  CashFlowReportPoint,
  DreReport,
  ReportFilters,
  ReportSummary,
  RevenueReportPoint,
} from "@/features/reports/reports.types";

export async function getReportSummary(filters: ReportFilters): Promise<ReportSummary> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  const paymentTotals = fillPaidOrders(await getOrderPaymentTotals(orders.map((order) => order.id)), orders);
  const payables = summarizePayables(await findPayablesDueBetween(await getCurrentOrganizationId(), filters));
  const received = sumBy(orders, (order) => paymentTotals.get(order.id)?.received ?? 0);
  const { returns, refunded } = summarizeReturns(await findReturnsBetween(await getCurrentOrganizationId(), filters));

  return {
    revenue: sumBy(orders, (order) => toNumber(order.total)),
    returns,
    refunded,
    received,
    receivable: sumBy(orders, (order) => paymentTotals.get(order.id)?.receivable ?? 0),
    ...payables,
    // Dinheiro devolvido a cliente também saiu do caixa.
    result: received - payables.paidExpenses - refunded,
  };
}

export async function getRevenueReport(filters: ReportFilters): Promise<RevenueReportPoint[]> {
  const orders = await findReportOrders(await getCurrentOrganizationId(), filters);
  const paymentTotals = fillPaidOrders(await getOrderPaymentTotals(orders.map((order) => order.id)), orders);

  return groupRevenueByDay(orders, paymentTotals);
}

export async function getCashFlowReport(filters: ReportFilters): Promise<CashFlowReportPoint[]> {
  return buildCashFlowSeries(await findCompletedMovementsBetween(await getCurrentOrganizationId(), filters));
}

/** DRE simplificada: receita, devoluções, custo dos produtos vendidos e despesas pagas no período (sem compras de mercadoria). */
export async function getDreReport(filters: ReportFilters): Promise<DreReport> {
  const organizationId = await getCurrentOrganizationId();
  const summary = await getReportSummary(filters);
  const orders = await findReportOrders(organizationId, filters);
  const items = await findOrderItemsByOrders(orders.map((order) => order.id));
  const returned = summarizeReturns(await findReturnsBetween(organizationId, filters));
  const costByProduct = await getProductCostMap(uniqueIds([...items.map((item) => item.product_id), ...returned.quantities.keys()]));

  // O que voltou para o estoque não é custo de mercadoria vendida.
  const returnedCost = [...returned.quantities].reduce((sum, [id, quantity]) => sum + (costByProduct.get(id) ?? 0) * quantity, 0);
  const costOfGoods = Math.max(calculateCostOfGoods(items, costByProduct) - returnedCost, 0);
  const fees = await getPaymentFees().catch(() => []);
  const paymentFees = estimateFees(orders.flatMap(paymentParts), fees);
  const netRevenue = summary.revenue - summary.returns - paymentFees;
  const grossProfit = netRevenue - costOfGoods;
  const expenses = summarizeExpenses(
    await findExpensesPaidBetween(organizationId, filters),
    await findPurchasePayableIds(organizationId),
  );
  const operatingExpenses = expenses.total;

  return {
    revenue: summary.revenue,
    deductions: summary.returns + paymentFees,
    paymentFees,
    netRevenue,
    costOfGoods,
    grossProfit,
    operatingExpenses,
    expensesByCategory: expenses.byCategory,
    netResult: grossProfit - operatingExpenses,
  };
}

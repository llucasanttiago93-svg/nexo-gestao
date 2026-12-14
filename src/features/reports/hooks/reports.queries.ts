import { useQuery } from "@tanstack/react-query";

import { reportsKeys } from "@/features/reports/hooks/reports.keys";
import { getDefaultReportPeriod } from "@/features/reports/services/reports.period.service";
import {
  getCategorySalesReport,
  getCustomerSalesReport,
  getPaymentMethodReport,
  getSalesChannelReport,
  getProductSalesReport,
} from "@/features/reports/services/reports.sales.service";
import {
  getCashFlowReport,
  getDreReport,
  getReportSummary,
  getRevenueReport,
} from "@/features/reports/services/reports.service";

import type { ReportFilters } from "@/features/reports/reports.types";

/** Os relatórios só consultam o banco com o período completo. */
function useReportQuery<T>(
  queryKey: readonly unknown[],
  filters: ReportFilters,
  load: (filters: ReportFilters) => Promise<T>,
) {
  return useQuery({
    queryKey,
    queryFn: () => load(filters),
    enabled: Boolean(filters.startDate) && Boolean(filters.endDate),
  });
}

export const useReportSummaryQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.summary(filters), filters, getReportSummary);

export const useRevenueReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.revenue(filters), filters, getRevenueReport);

export const useCashFlowReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.cashFlow(filters), filters, getCashFlowReport);

export const useProductSalesReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.products(filters), filters, getProductSalesReport);

export const useCustomerSalesReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.customers(filters), filters, getCustomerSalesReport);

export const useCategorySalesReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.categories(filters), filters, getCategorySalesReport);

export const usePaymentMethodReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.paymentMethods(filters), filters, getPaymentMethodReport);

export const useSalesChannelReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.salesChannels(filters), filters, getSalesChannelReport);

export const useDreReportQuery = (filters: ReportFilters) =>
  useReportQuery(reportsKeys.dre(filters), filters, getDreReport);

export function useDefaultReportPeriodQuery() {
  return useQuery({
    queryKey: reportsKeys.defaultPeriod(),
    queryFn: getDefaultReportPeriod,
    staleTime: Infinity,
  });
}

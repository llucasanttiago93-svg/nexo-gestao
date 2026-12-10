import { useMemo, useState } from "react";

import {
  useCashFlowReportQuery,
  useCategorySalesReportQuery,
  useCustomerSalesReportQuery,
  useDefaultReportPeriodQuery,
  useDreReportQuery,
  usePaymentMethodReportQuery,
  useProductSalesReportQuery,
  useReportSummaryQuery,
  useRevenueReportQuery,
} from "@/features/reports/hooks/reports.queries";
import { getCurrentMonthPeriod } from "@/features/reports/services/reports.period.service";

import type { ReportFilters } from "@/features/reports/reports.types";

function getInitialFilters(): ReportFilters {
  return { ...getCurrentMonthPeriod(), customerId: "", categoryId: "", paymentMethod: "" };
}

/** Filtros da tela de relatórios e todas as consultas que dependem deles. */
export function useReportsPage() {
  const defaultPeriodQuery = useDefaultReportPeriodQuery();
  const [filters, setFilters] = useState<ReportFilters>(getInitialFilters);

  // Data vazia no filtro cai no período padrão.
  const effectiveFilters = useMemo<ReportFilters>(
    () => ({
      ...filters,
      startDate: filters.startDate || defaultPeriodQuery.data?.startDate || "",
      endDate: filters.endDate || defaultPeriodQuery.data?.endDate || "",
    }),
    [filters, defaultPeriodQuery.data],
  );

  const revenue = useRevenueReportQuery(effectiveFilters);
  const totalOrders = revenue.data?.reduce((total, item) => total + (item.orders ?? 0), 0) ?? 0;

  return {
    filters: effectiveFilters,
    setFilters,
    resetFilters: () => setFilters(getInitialFilters()),
    summary: useReportSummaryQuery(effectiveFilters).data,
    totalOrders,
    revenue,
    cashFlow: useCashFlowReportQuery(effectiveFilters),
    products: useProductSalesReportQuery(effectiveFilters),
    customers: useCustomerSalesReportQuery(effectiveFilters),
    categories: useCategorySalesReportQuery(effectiveFilters),
    paymentMethods: usePaymentMethodReportQuery(effectiveFilters),
    dre: useDreReportQuery(effectiveFilters),
  };
}

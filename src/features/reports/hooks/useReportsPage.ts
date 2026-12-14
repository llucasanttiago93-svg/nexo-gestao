import { useMemo, useState } from "react";

import {
  useCashFlowReportQuery,
  useCategorySalesReportQuery,
  useCustomerSalesReportQuery,
  useDefaultReportPeriodQuery,
  useDreReportQuery,
  usePaymentMethodReportQuery,
  useSalesChannelReportQuery,
  useProductSalesReportQuery,
  useReportSummaryQuery,
  useRevenueReportQuery,
} from "@/features/reports/hooks/reports.queries";
import { buildReportExportRows, buildReportFileName } from "@/features/reports/reports.export";
import { getCurrentMonthPeriod } from "@/features/reports/services/reports.period.service";
import { downloadCsv, toCsv } from "@/utils/csv";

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
  const summary = useReportSummaryQuery(effectiveFilters).data;
  const products = useProductSalesReportQuery(effectiveFilters);
  const customers = useCustomerSalesReportQuery(effectiveFilters);

  const exportReport = () => {
    const rows = buildReportExportRows({
      filters: effectiveFilters,
      summary,
      products: products.data ?? [],
      customers: customers.data ?? [],
    });

    downloadCsv(buildReportFileName(effectiveFilters), toCsv(rows));
  };
  const totalOrders = revenue.data?.reduce((total, item) => total + (item.orders ?? 0), 0) ?? 0;

  return {
    filters: effectiveFilters,
    setFilters,
    resetFilters: () => setFilters(getInitialFilters()),
    summary,
    totalOrders,
    revenue,
    cashFlow: useCashFlowReportQuery(effectiveFilters),
    products,
    customers,
    exportReport,
    canExport: Boolean(products.data && customers.data),
    categories: useCategorySalesReportQuery(effectiveFilters),
    paymentMethods: usePaymentMethodReportQuery(effectiveFilters),
    salesChannels: useSalesChannelReportQuery(effectiveFilters),
    dre: useDreReportQuery(effectiveFilters),
  };
}

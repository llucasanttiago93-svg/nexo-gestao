import type { ReportFilters } from "@/features/reports/reports.types";

export const reportsKeys = {
  all: ["reports"] as const,
  summary: (filters: ReportFilters) => [...reportsKeys.all, "summary", filters] as const,
  revenue: (filters: ReportFilters) => [...reportsKeys.all, "revenue", filters] as const,
  cashFlow: (filters: ReportFilters) => [...reportsKeys.all, "cash-flow", filters] as const,
  products: (filters: ReportFilters) => [...reportsKeys.all, "products", filters] as const,
  customers: (filters: ReportFilters) => [...reportsKeys.all, "customers", filters] as const,
  categories: (filters: ReportFilters) => [...reportsKeys.all, "categories", filters] as const,
  paymentMethods: (filters: ReportFilters) => [...reportsKeys.all, "payment-methods", filters] as const,
  salesChannels: (filters: ReportFilters) => [...reportsKeys.all, "sales-channels", filters] as const,
  dre: (filters: ReportFilters) => [...reportsKeys.all, "dre", filters] as const,
  defaultPeriod: () => [...reportsKeys.all, "default-period"] as const,
};

import { BarChart3 } from "lucide-react";

import { CashFlowReport } from "@/features/reports/components/CashFlowReport";
import { CategorySalesReport } from "@/features/reports/components/CategorySalesReport";
import { CustomerSalesReport } from "@/features/reports/components/CustomerSalesReport";
import { DreReportSection } from "@/features/reports/components/DreReportSection";
import { PaymentMethodReport } from "@/features/reports/components/PaymentMethodReport";
import { SalesChannelReport } from "@/features/reports/components/SalesChannelReport";
import { ProductSalesReport } from "@/features/reports/components/ProductSalesReport";
import { ReportFilters } from "@/features/reports/components/ReportFilters";
import { ReportsHeader } from "@/features/reports/components/ReportsHeader";
import { ReportsSectionTitle } from "@/features/reports/components/ReportsSectionTitle";
import { ReportsSummarySection } from "@/features/reports/components/ReportsSummarySection";
import { RevenueReport } from "@/features/reports/components/RevenueReport";
import { useReportsPage } from "@/features/reports/hooks/useReportsPage";

export default function Reports() {
  const reports = useReportsPage();

  return (
    <div className="min-h-full bg-slate-50">
      <div className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        <ReportsHeader
          onResetPeriod={reports.resetFilters}
          onExport={reports.exportReport}
          canExport={reports.canExport}
        />

        <div className="mb-6">
          <ReportFilters filters={reports.filters} onChange={reports.setFilters} />
        </div>

        <ReportsSummarySection summary={reports.summary} totalOrders={reports.totalOrders} />

        <section className="mb-6 grid gap-6 xl:grid-cols-2">
          <RevenueReport data={reports.revenue.data ?? []} isLoading={reports.revenue.isLoading} />
          <CashFlowReport data={reports.cashFlow.data ?? []} isLoading={reports.cashFlow.isLoading} />
        </section>

        <section className="mb-6">
          <ReportsSectionTitle
            title="Análise comercial"
            description="Entenda quais produtos, clientes e categorias geram mais vendas."
          />

          <div className="grid gap-6 xl:grid-cols-2">
            <ProductSalesReport data={reports.products.data ?? []} isLoading={reports.products.isLoading} />
            <CustomerSalesReport data={reports.customers.data ?? []} isLoading={reports.customers.isLoading} />
          </div>
        </section>

        <section className="mb-6 grid gap-6 xl:grid-cols-2">
          <CategorySalesReport data={reports.categories.data ?? []} isLoading={reports.categories.isLoading} />
          <PaymentMethodReport
            data={reports.paymentMethods.data ?? []}
            isLoading={reports.paymentMethods.isLoading}
          />
          <SalesChannelReport data={reports.salesChannels.data ?? []} isLoading={reports.salesChannels.isLoading} />
        </section>

        <DreReportSection dre={reports.dre.data} isLoading={reports.dre.isLoading} />

        <div className="flex flex-col gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 size={14} />
            <span>Relatórios calculados com base nos dados registrados no Nexo Gestão.</span>
          </div>

          <span>
            Período: {reports.filters.startDate} até {reports.filters.endDate}
          </span>
        </div>
      </div>
    </div>
  );
}

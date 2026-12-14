import {
  DashboardLoadError,
  DashboardLoading,
  DashboardTitle,
} from "@/features/dashboard/components/DashboardLoadState";
import { DashboardAlerts } from "@/features/dashboard/components/DashboardAlerts";
import { DashboardToday } from "@/features/dashboard/components/DashboardToday";
import { DashboardMetrics } from "@/features/dashboard/components/DashboardMetrics";
import { DashboardInsightsSection } from "@/features/dashboard/components/insights/DashboardInsightsSection";
import { LowStockProducts } from "@/features/dashboard/components/LowStockProducts";
import { RecentOrders } from "@/features/dashboard/components/RecentOrders";
import { RevenueChart } from "@/features/dashboard/components/RevenueChart";
import { SalesChart } from "@/features/dashboard/components/SalesChart";
import { useDashboardQuery } from "@/features/dashboard/hooks/dashboard.queries";
import { FiscalAlerts } from "@/features/fiscal/components/FiscalAlerts";

export function Dashboard() {
  const { data, isLoading, isError, error, refetch } = useDashboardQuery();

  if (isLoading) {
    return <DashboardLoading />;
  }

  if (isError || !data) {
    return <DashboardLoadError error={error} onRetry={() => void refetch()} />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <DashboardTitle />

      <DashboardToday metrics={data.metrics} />

      <DashboardAlerts />

      <FiscalAlerts />

      <DashboardInsightsSection part="top" />

      <DashboardMetrics metrics={data.metrics} />

      <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          <RevenueChart data={data.chart} />
        </div>

        <div className="min-w-0">
          <SalesChart data={data.chart} />
        </div>
      </section>

      <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <RecentOrders orders={data.recentOrders} />
        </div>

        <div className="min-w-0">
          <LowStockProducts products={data.lowStockProducts} />
        </div>
      </section>

      <DashboardInsightsSection part="bottom" />
    </div>
  );
}

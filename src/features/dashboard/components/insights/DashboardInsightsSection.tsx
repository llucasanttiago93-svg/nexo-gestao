import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { DashboardCustomerCare } from "@/features/dashboard/components/insights/DashboardCustomerCare";
import { DashboardGoal } from "@/features/dashboard/components/insights/DashboardGoal";
import { DashboardMoney } from "@/features/dashboard/components/insights/DashboardMoney";
import { DashboardSalesMix } from "@/features/dashboard/components/insights/DashboardSalesMix";
import { useDashboardInsightsQuery } from "@/features/dashboard/hooks/dashboard.queries";

/** Dinheiro, meta, canais, mais vendidos e clientes para chamar. */
export function DashboardInsightsSection({ part }: { part: "top" | "bottom" }) {
  const { data, isLoading, isError, error, refetch } = useDashboardInsightsQuery();

  if (isLoading) return part === "top" ? <div className="h-36 animate-pulse rounded-xl bg-slate-100" /> : null;
  if (isError || !data) {
    return part === "top" ? <ErrorPanel title="Não foi possível carregar o resumo do mês" error={error} onRetry={() => void refetch()} /> : null;
  }

  if (part === "top") {
    return (
      <div className="space-y-4 sm:space-y-6">
        <DashboardMoney insights={data} />
        <DashboardGoal revenue={data.monthRevenue} goal={data.monthlyGoal} />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <DashboardSalesMix insights={data} />
      <DashboardCustomerCare insights={data} />
    </div>
  );
}

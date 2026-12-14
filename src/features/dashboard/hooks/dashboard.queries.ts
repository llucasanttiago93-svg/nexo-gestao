import { useQuery } from "@tanstack/react-query";

import { getDashboardAlerts } from "@/features/dashboard/services/dashboard-alerts.service";
import { getDashboardData } from "@/features/dashboard/services/dashboard.service";
import { getDashboardInsights } from "@/features/dashboard/services/dashboard-insights.service";

export const dashboardQueryKeys = {
  all: ["dashboard"] as const,
};

export function useDashboardQuery() {
  return useQuery({
    queryKey: dashboardQueryKeys.all,
    queryFn: getDashboardData,
    staleTime: 30_000,
  });
}
export function useDashboardAlertsQuery() {
  return useQuery({
    queryKey: [...dashboardQueryKeys.all, "alerts"],
    queryFn: getDashboardAlerts,
    staleTime: 60_000,
  });
}

export function useDashboardInsightsQuery() {
  return useQuery({
    queryKey: [...dashboardQueryKeys.all, "insights"],
    queryFn: getDashboardInsights,
    staleTime: 60_000,
  });
}

import { findDashboardInsights, saveMonthlySalesGoal } from "@/features/dashboard/repositories/dashboard-insights.repository";

import type { DashboardInsights } from "@/features/dashboard/dashboard.insights.types";

export function getDashboardInsights(): Promise<DashboardInsights> {
  return findDashboardInsights();
}

export async function updateMonthlyGoal(amount: number): Promise<void> {
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Digite a meta em reais, ex.: 30000.");
  await saveMonthlySalesGoal(Math.round(amount * 100) / 100);
}

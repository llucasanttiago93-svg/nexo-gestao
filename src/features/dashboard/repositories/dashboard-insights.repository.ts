import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { DashboardInsights } from "@/features/dashboard/dashboard.insights.types";

interface InsightsRow {
  can_see_finance: boolean;
  accounts: { name: string; balance: number | string }[];
  receivable_week: number | string;
  payable_week: number | string;
  orders_to_ship: number;
  month_revenue: number | string;
  month_cost: number | string;
  month_fees: number | string;
  monthly_goal: number | string;
  channels: { channel: string; orders: number; revenue: number | string }[];
  top_products: { name: string; quantity: number; revenue: number | string }[];
  lapsed_customers: { id: string; name: string; phone: string | null; orders: number; spent: number | string; last_order: string }[];
  birthdays: { id: string; name: string; phone: string | null; day: string }[];
}

function mapInsights(row: InsightsRow): DashboardInsights {
  return {
    canSeeFinance: row.can_see_finance,
    accounts: row.accounts.map((account) => ({ name: account.name, balance: Number(account.balance) })),
    receivableWeek: Number(row.receivable_week),
    payableWeek: Number(row.payable_week),
    ordersToShip: row.orders_to_ship,
    monthRevenue: Number(row.month_revenue),
    monthCost: Number(row.month_cost),
    monthFees: Number(row.month_fees),
    monthlyGoal: Number(row.monthly_goal),
    channels: row.channels.map((item) => ({ ...item, revenue: Number(item.revenue) })),
    topProducts: row.top_products.map((item) => ({ ...item, revenue: Number(item.revenue) })),
    lapsedCustomers: row.lapsed_customers.map((item) => ({ ...item, spent: Number(item.spent), lastOrder: item.last_order })),
    birthdays: row.birthdays,
  };
}

export async function findDashboardInsights(): Promise<DashboardInsights> {
  const { data, error } = await supabase.rpc("dashboard_insights");
  throwIfError(error, "Não foi possível carregar o resumo do painel");
  return mapInsights(data as InsightsRow);
}

export async function saveMonthlySalesGoal(amount: number): Promise<void> {
  const { error } = await supabase.rpc("set_monthly_sales_goal", { p_amount: amount });
  throwIfError(error, "Não foi possível salvar a meta");
}

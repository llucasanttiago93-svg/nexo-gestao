/** O que o painel mostra além do básico (função dashboard_insights, migração 050). */
export interface DashboardInsights {
  canSeeFinance: boolean;
  accounts: { name: string; balance: number }[];
  receivableWeek: number;
  payableWeek: number;
  ordersToShip: number;
  monthRevenue: number;
  monthCost: number;
  monthFees: number;
  monthlyGoal: number;
  channels: { channel: string; orders: number; revenue: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
  lapsedCustomers: { id: string; name: string; phone: string | null; orders: number; spent: number; lastOrder: string }[];
  birthdays: { id: string; name: string; phone: string | null; day: string }[];
}

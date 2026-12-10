import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  countCustomers,
  findLowestStockProducts,
  findOrderTotalsInRange,
  findRecentOrders,
} from "@/features/dashboard/repositories/dashboard.repository";
import {
  selectLowStock,
  sumRevenue,
  summarizeOrders,
  toDashboardOrder,
} from "@/features/dashboard/services/dashboard.calculations";
import { getMonthRange } from "@/utils/date-range";

import type {
  DashboardChartItem,
  DashboardData,
} from "@/features/dashboard/dashboard.types";
import type { TenantScope } from "@/features/organization/organization.types";

const CHART_MONTHS = 6;
const RECENT_ORDERS_LIMIT = 5;
const LOW_STOCK_SCAN_LIMIT = 10;

async function getMonthSummary(scope: TenantScope, offset: number) {
  const orders = await findOrderTotalsInRange(
    scope,
    getMonthRange(offset),
    "Não foi possível carregar os pedidos",
  );

  return summarizeOrders(orders);
}

/** Faturamento e pedidos dos últimos seis meses, do mais antigo ao atual. */
async function getChartData(scope: TenantScope): Promise<DashboardChartItem[]> {
  const offsets = Array.from(
    { length: CHART_MONTHS },
    (_, index) => index - (CHART_MONTHS - 1),
  );

  return Promise.all(
    offsets.map(async (offset) => {
      const range = getMonthRange(offset);
      const orders = await findOrderTotalsInRange(
        scope,
        range,
        "Não foi possível carregar o gráfico",
      );

      return {
        month: new Date(range.start).toLocaleDateString("pt-BR", {
          month: "short",
        }),
        revenue: sumRevenue(orders),
        orders: orders.length,
      };
    }),
  );
}

export async function getDashboardData(): Promise<DashboardData> {
  const scope = await getTenantScope();

  const [current, previous, customers, previousCustomers, chart, recent, stock] =
    await Promise.all([
      getMonthSummary(scope, 0),
      getMonthSummary(scope, -1),
      countCustomers(scope, getMonthRange(0)),
      countCustomers(scope, getMonthRange(-1)),
      getChartData(scope),
      findRecentOrders(scope, RECENT_ORDERS_LIMIT),
      findLowestStockProducts(scope, LOW_STOCK_SCAN_LIMIT),
    ]);

  return {
    metrics: {
      revenue: current.revenue,
      orders: current.orders,
      customers,
      averageTicket: current.averageTicket,
      previousRevenue: previous.revenue,
      previousOrders: previous.orders,
      previousCustomers,
      previousAverageTicket: previous.averageTicket,
    },
    chart,
    recentOrders: recent.map(toDashboardOrder),
    lowStockProducts: selectLowStock(stock),
  };
}

import type { ReactNode } from "react";
import {
  CircleDollarSign,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";

import { MetricCard } from "@/features/dashboard/components/MetricCard";
import { useSettings } from "@/features/settings/hooks/useSettings";
import {
  calculatePercentageChange,
  formatPercentage,
} from "@/utils/percentage";

import type { DashboardMetrics as Metrics } from "@/features/dashboard/dashboard.types";

interface MetricDefinition {
  title: string;
  value: string;
  current: number;
  previous: number;
  description: string;
  icon: ReactNode;
}

export function DashboardMetrics({ metrics }: { metrics: Metrics }) {
  const { formatCurrency } = useSettings();

  const cards: MetricDefinition[] = [
    {
      title: "Faturamento",
      value: formatCurrency(metrics.revenue),
      current: metrics.revenue,
      previous: metrics.previousRevenue,
      description: "vs. mesmo período do mês passado",
      icon: <CircleDollarSign size={20} />,
    },
    {
      title: "Pedidos",
      value: metrics.orders.toLocaleString("pt-BR"),
      current: metrics.orders,
      previous: metrics.previousOrders,
      description: "vs. mesmo período do mês passado",
      icon: <ShoppingCart size={20} />,
    },
    {
      title: "Clientes",
      value: metrics.customers.toLocaleString("pt-BR"),
      current: metrics.customers,
      previous: metrics.previousCustomers,
      description: "novos no mês, vs. mesmo período do mês passado",
      icon: <Users size={20} />,
    },
    {
      title: "Valor médio por venda",
      value: formatCurrency(metrics.averageTicket),
      current: metrics.averageTicket,
      previous: metrics.previousAverageTicket,
      description: "vs. mesmo período do mês passado",
      icon: <TrendingUp size={20} />,
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
      {cards.map(({ current, previous, ...card }) => {
        const change = calculatePercentageChange(current, previous);

        return (
          <MetricCard
            key={card.title}
            {...card}
            change={formatPercentage(change)}
            positive={change >= 0}
          />
        );
      })}
    </section>
  );
}

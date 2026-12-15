import {
  BarChart3,
  CircleDollarSign,
  CreditCard,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";
import { ReportMetricCard } from "@/features/reports/components/ReportMetricCard";
import { ReportsSectionTitle } from "@/features/reports/components/ReportsSectionTitle";

import type { ReportSummary } from "@/features/reports/reports.types";

interface ReportsSummarySectionProps {
  summary: ReportSummary | undefined;
  totalOrders: number;
}

/** Os oito indicadores do topo da tela de relatórios. */
export function ReportsSummarySection({ summary, totalOrders }: ReportsSummarySectionProps) {
  const { formatCurrency } = useSettings();
  const value = (key: keyof ReportSummary) => formatCurrency(summary?.[key] ?? 0);
  const isPositive = (summary?.result ?? 0) >= 0;

  return (
    <>
      <section className="mb-6">
        <ReportsSectionTitle title="Visão geral" description="Principais indicadores do período." />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ReportMetricCard title="Faturamento" value={value("revenue")} icon={CircleDollarSign}
            description={summary?.returns ? `Total vendido (devoluções: ${value("returns")})` : "Total vendido no período"} />
          <ReportMetricCard title="Recebido" value={value("received")} icon={TrendingUp} description="Vendas já recebidas" variant="positive" />
          <ReportMetricCard title="A receber" value={value("receivable")} icon={Wallet} description="Valores pendentes" />
          <ReportMetricCard title="Despesas" value={value("expenses")} icon={TrendingDown} description="Contas que vencem no período" variant="negative" />
        </div>
      </section>

      <section className="mb-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ReportMetricCard title="Despesas pagas" value={value("paidExpenses")} icon={CreditCard} description="Dessas contas, o que já foi pago" variant="negative" />
          <ReportMetricCard title="A pagar" value={value("payable")} icon={Wallet} description="Dessas contas, o que falta pagar" />
          <ReportMetricCard
            title="Resultado"
            value={value("result")}
            icon={isPositive ? TrendingUp : TrendingDown}
            description="Recebido menos pagamentos e devoluções em dinheiro"
            variant={isPositive ? "positive" : "negative"}
          />
          <ReportMetricCard title="Pedidos analisados" value={String(totalOrders)} icon={BarChart3} description="Pedidos no período" />
        </div>
      </section>
    </>
  );
}

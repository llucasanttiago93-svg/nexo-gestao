import { Link } from "react-router-dom";

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { useCustomerBalanceQuery } from "@/features/finance/hooks/customer-balance.queries";
import { useCustomerOrderHistoryQuery } from "@/features/orders/hooks/orders.queries";
import { ORDER_STATUS_LABELS } from "@/features/orders/orders.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

interface CustomerHistoryCardProps {
  customerId: string;
  showBalance: boolean;
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className={`mt-1 text-base font-semibold ${tone ?? "text-slate-900"}`}>{value}</dd>
    </div>
  );
}

/** Quanto o cliente já comprou, quando foi a última vez, o que deve e os últimos pedidos. */
export function CustomerHistoryCard({ customerId, showBalance }: CustomerHistoryCardProps) {
  const history = useCustomerOrderHistoryQuery(customerId);
  const balance = useCustomerBalanceQuery(showBalance ? customerId : undefined);
  const { formatCurrency, formatDate } = useSettings();

  if (history.isError) {
    return <ErrorPanel title="Não foi possível carregar o histórico do cliente" error={history.error} onRetry={() => void history.refetch()} />;
  }
  if (!history.data) return <div className="h-40 animate-pulse rounded-xl bg-slate-100" />;

  const { summary, recent } = history.data;
  const days = summary.daysSinceLastOrder;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-900">Histórico do cliente</h2>
        <p className="text-xs text-slate-500">Compras feitas e o que ainda falta receber. Pedidos cancelados não entram na conta.</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label="Já comprou" value={formatCurrency(summary.totalSpent)} />
        <Metric label="Pedidos" value={String(summary.orderCount)} />
        <Metric label="Valor médio por pedido" value={formatCurrency(summary.averageTicket)} />
        <Metric label="Última compra" value={days === null ? "Nunca comprou" : days === 0 ? "Hoje" : `Há ${days} dia(s)`} />
        {balance.data && (
          <>
            <Metric label="Falta pagar" value={formatCurrency(balance.data.open)} tone={balance.data.open > 0 ? "text-amber-700" : undefined} />
            <Metric label="Vencido" value={formatCurrency(balance.data.overdue)} tone={balance.data.overdue > 0 ? "text-red-700" : undefined} />
          </>
        )}
      </dl>
      {recent.length === 0 ? (
        <p className="text-sm text-slate-500">Este cliente ainda não tem pedidos. Crie um em Pedidos ou no PDV.</p>
      ) : (
        <ul className="divide-y divide-slate-100 text-sm">
          {recent.map((order) => (
            <li key={order.id} className="flex items-center justify-between gap-3 py-2">
              <Link to={`/orders/${order.id}`} className="font-medium text-[var(--color-primary)]">Pedido #{order.orderNumber}</Link>
              <span className="text-xs text-slate-500">{formatDate(order.createdAt)} · {ORDER_STATUS_LABELS[order.status]}</span>
              <span className="font-semibold text-slate-900">{formatCurrency(order.total)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

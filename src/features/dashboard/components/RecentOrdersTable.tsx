import { OrderStatusPill } from "@/features/dashboard/components/OrderStatusPill";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { DashboardOrder } from "@/features/dashboard/dashboard.types";

export interface RecentOrdersListProps {
  orders: DashboardOrder[];
  onOpen: (orderId: string) => void;
}

const HEADERS = ["Pedido", "Cliente", "Data", "Valor", "Status"];

/** Pedidos recentes em tabela (tablet e computador). */
export function RecentOrdersTable({ orders, onOpen }: RecentOrdersListProps) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[650px]">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-slate-50">
            {HEADERS.map((header) => (
              <th
                key={header}
                className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr
              key={order.id}
              onClick={() => onOpen(order.id)}
              className="cursor-pointer border-b border-[var(--color-border-light)] transition last:border-0 hover:bg-slate-50"
            >
              <td className="px-5 py-4 text-sm font-semibold text-[var(--color-text-primary)]">#{order.orderNumber}</td>
              <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">{order.customerName}</td>
              <td className="px-5 py-4 text-sm text-[var(--color-text-secondary)]">{formatDate(order.createdAt)}</td>
              <td className="px-5 py-4 text-sm font-medium text-[var(--color-text-primary)]">{formatCurrency(order.total)}</td>
              <td className="px-5 py-4"><OrderStatusPill status={order.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

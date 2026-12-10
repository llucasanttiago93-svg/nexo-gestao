import { OrderStatusPill } from "@/features/dashboard/components/OrderStatusPill";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { RecentOrdersListProps } from "@/features/dashboard/components/RecentOrdersTable";

/** Pedidos recentes em lista (celular). */
export function RecentOrdersMobileList({ orders, onOpen }: RecentOrdersListProps) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <ul className="divide-y divide-[var(--color-border-light)] md:hidden">
      {orders.map((order) => (
        <li key={order.id}>
          <button
            type="button"
            onClick={() => onOpen(order.id)}
            className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition active:bg-slate-50"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">#{order.orderNumber}</p>
              <p className="truncate text-sm text-[var(--color-text-secondary)]">{order.customerName}</p>
              <p className="text-xs text-[var(--color-text-muted)]">{formatDate(order.createdAt)}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <span className="text-sm font-semibold text-[var(--color-text-primary)]">{formatCurrency(order.total)}</span>
              <OrderStatusPill status={order.status} />
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
}

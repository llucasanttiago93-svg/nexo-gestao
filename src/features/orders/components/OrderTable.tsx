import { getSalesChannelLabel } from "@/features/orders/orders.constants";
import { OrderRowActions } from "@/features/orders/components/OrderRowActions";
import { getOrderStatusBadge } from "@/features/orders/components/order-details/order-status.config";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { Order } from "@/features/orders/orders.types";

interface OrderTableProps {
  orders: Order[];
  onView: (orderId: string) => void;
}

const HEAD = "px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]";
const COLUMNS = ["Pedido", "Cliente", "Data", "Valor", "Situação"];

/** Lista de pedidos: clicar em qualquer lugar da linha abre o pedido. */
export function OrderTable({ orders, onView }: OrderTableProps) {
  const { formatCurrency, formatDate } = useSettings();

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px]">
        <thead>
          <tr className="border-b border-[var(--color-border)] bg-slate-50">
            {COLUMNS.map((column) => <th key={column} className={HEAD}>{column}</th>)}
            <th className={`${HEAD} text-right`}>Ação</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => {
            const badge = getOrderStatusBadge(order.status);
            return (
              <tr
                key={order.id}
                onClick={() => onView(order.id)}
                onKeyDown={(event) => event.key === "Enter" && onView(order.id)}
                tabIndex={0}
                aria-label={`Abrir pedido ${order.orderNumber}`}
                className="cursor-pointer border-b border-[var(--color-border-light)] last:border-0 hover:bg-slate-50 focus:bg-slate-50 focus:outline-none"
              >
                <td className="px-5 py-3 text-sm font-semibold text-[var(--color-text-primary)]">
                  #{order.orderNumber}
                  {order.blingNumber && <span className="block text-xs font-normal text-[var(--color-text-muted)]">Bling {order.blingNumber}</span>}
                </td>
                <td className="px-5 py-3 text-sm text-[var(--color-text-primary)]">
                  {order.customerName}
                  {order.salesChannel && <span className="block text-xs text-[var(--color-text-muted)]">{getSalesChannelLabel(order.salesChannel)}</span>}
                </td>
                <td className="px-5 py-3 text-sm text-[var(--color-text-secondary)]">{formatDate(order.createdAt)}</td>
                <td className="px-5 py-3 text-sm font-semibold text-[var(--color-text-primary)]">{formatCurrency(order.total)}</td>
                <td className="px-5 py-3">
                  <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${badge.className}`}>{badge.label}</span>
                </td>
                <td className="px-5 py-3"><OrderRowActions order={order} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

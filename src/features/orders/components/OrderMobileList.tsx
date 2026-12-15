import { getOrderStatusBadge } from "@/features/orders/components/order-details/order-status.config";
import type { Order } from "@/features/orders/orders.types";
import { useSettings } from "@/features/settings/hooks/useSettings";

interface OrderMobileListProps {
  orders: Order[];
  onView: (orderId: string) => void;
}



export function OrderMobileList({
  orders,
  onView,
}: OrderMobileListProps) {
  const { formatCurrency } = useSettings();

  return (
    <div className="divide-y divide-[var(--color-border-light)] md:hidden">
      {orders.map((order) => (
        <button
          key={order.id}
          type="button"
          onClick={() => onView(order.id)}
          className="block w-full px-4 py-4 text-left transition hover:bg-slate-50"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                #{order.orderNumber}
                {order.blingNumber && <span className="ml-2 text-xs font-normal text-[var(--color-text-muted)]">Bling {order.blingNumber}</span>}
              </p>

              <p className="mt-1 truncate text-sm text-[var(--color-text-secondary)]">
                {order.customerName}
              </p>
            </div>

            <p className="shrink-0 text-sm font-semibold text-[var(--color-text-primary)]">
              {formatCurrency(order.total)}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-[var(--color-text-muted)]">
              {new Date(
                order.createdAt,
              ).toLocaleDateString("pt-BR")}
            </span>

            <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusBadge(order.status).className}`}>
              {getOrderStatusBadge(order.status).label}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
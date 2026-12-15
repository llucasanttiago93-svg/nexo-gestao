
import { formatDateTime } from "@/features/orders/components/order-details/order-details.format";
import { getOrderStatusBadge } from "@/features/orders/components/order-details/order-status.config";
import { OrderStatusSelect } from "@/features/orders/components/order-details/OrderStatusSelect";

import type { OrderDetails } from "@/features/orders/orders.types";

interface OrderDetailsHeaderProps {
  order: OrderDetails;
}

export function OrderDetailsHeader({ order }: OrderDetailsHeaderProps) {
  const badge = getOrderStatusBadge(order.status);

  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            Pedido #{order.orderNumber}
          </h1>

          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge.className}`}>
            {badge.label}
          </span>
        </div>

        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Criado em {formatDateTime(order.createdAt)}
        </p>
      </div>

      <OrderStatusSelect orderId={order.id} status={order.status} paymentStatus={order.paymentStatus} />
    </section>
  );
}

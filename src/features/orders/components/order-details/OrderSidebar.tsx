import { CalendarDays, CreditCard, User } from "lucide-react";
import { getPaymentMethodLabel, getSalesChannelLabel } from "@/features/orders/orders.constants";
import { useNavigate } from "react-router-dom";

import { formatShortDate } from "@/features/orders/components/order-details/order-details.format";
import { getPaymentStatusBadge } from "@/features/orders/components/order-details/order-status.config";
import { SidebarCard } from "@/features/orders/components/order-details/SidebarCard";

import type { Order } from "@/features/orders/orders.types";

export function OrderSidebar({ order }: { order: Order }) {
  const navigate = useNavigate();
  const paymentBadge = getPaymentStatusBadge(order.paymentStatus);

  return (
    <aside className="space-y-5">
      <SidebarCard icon={User} iconClassName="bg-slate-100 text-slate-600" title="Cliente">
        <div className="mt-4">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">{order.customerName}</p>

          {!order.customerId && (
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Cliente não vinculado</p>
          )}
        </div>
      </SidebarCard>

      <SidebarCard icon={CreditCard} iconClassName="bg-green-50 text-green-600" title="Pagamento">
        <div className="mt-4 space-y-4">
          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Status</p>

            <span
              className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${paymentBadge.className}`}
            >
              {paymentBadge.label}
            </span>

            {order.paymentStatus !== "paid" && (
              <>
                <p className="mt-2 text-xs leading-5 text-[var(--color-text-muted)]">
                  Quando o cliente pagar, registre o recebimento no Financeiro.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/finance")}
                  className="mt-3 inline-flex h-9 items-center rounded-lg border border-[var(--color-border)] px-3 text-xs font-medium text-[var(--color-text-primary)] transition hover:bg-slate-50"
                >
                  Ir para Financeiro
                </button>
              </>
            )}
          </div>

          <div>
            <p className="text-xs text-[var(--color-text-muted)]">Forma de pagamento</p>
            <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">
              {getPaymentMethodLabel(order.paymentMethod)}
            </p>
          </div>
        </div>
      </SidebarCard>

      <SidebarCard icon={CalendarDays} iconClassName="bg-purple-50 text-purple-600" title="Informações">
        <div className="mt-4">
          <p className="text-xs text-[var(--color-text-muted)]">Data do pedido</p>
          <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">
            {formatShortDate(order.createdAt)}
          </p>
        </div>
        <div className="mt-4">
          <p className="text-xs text-[var(--color-text-muted)]">Onde foi a venda</p>
          <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">{getSalesChannelLabel(order.salesChannel)}</p>
        </div>
      </SidebarCard>
    </aside>
  );
}

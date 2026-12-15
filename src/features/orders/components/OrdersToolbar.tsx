import { Search } from "lucide-react";

import { OrderFilters } from "@/features/orders/components/OrderFilters";
import { OrderStatusTabs } from "@/features/orders/components/OrderStatusTabs";

import type { useOrdersList } from "@/features/orders/hooks/useOrdersList";

type OrdersList = ReturnType<typeof useOrdersList>;

/** Abas de situação + busca, período e pagamento da lista de pedidos. */
export function OrdersToolbar({ list }: { list: OrdersList }) {
  return (
    <section className="space-y-3 rounded-xl border border-[var(--color-border)] bg-white p-3 shadow-[var(--shadow-sm)] sm:p-4">
      <OrderStatusTabs value={list.status} onChange={list.setStatus} />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative w-full xl:max-w-md">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            value={list.search}
            onChange={(event) => list.setSearch(event.target.value)}
            placeholder="Número do pedido (Nexo ou Bling) ou nome do cliente"
            aria-label="Buscar pedido"
            className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white pl-10 pr-3 text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <OrderFilters
          period={list.period}
          onPeriodChange={list.setPeriod}
          paymentStatus={list.paymentStatus}
          onPaymentStatusChange={list.setPaymentStatus}
        />

        {!list.isDefault && (
          <button type="button" onClick={list.clearFilters} className="h-10 shrink-0 rounded-lg px-3 text-sm font-medium text-[var(--color-primary)] hover:bg-blue-50 xl:ml-auto">
            Limpar filtros
          </button>
        )}
      </div>
    </section>
  );
}

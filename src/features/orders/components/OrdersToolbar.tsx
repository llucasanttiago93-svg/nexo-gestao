import { Search } from "lucide-react";

import { OrderFilters } from "@/features/orders/components/OrderFilters";

import type { useOrdersList } from "@/features/orders/hooks/useOrdersList";

type OrdersList = ReturnType<typeof useOrdersList>;

/** Busca por número ou cliente + período + filtros de status da listagem de pedidos. */
export function OrdersToolbar({ list }: { list: OrdersList }) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-sm)]">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />

          <input
            value={list.search}
            onChange={(event) => list.setSearch(event.target.value)}
            placeholder="Buscar pelo número do pedido ou nome do cliente..."
            className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white pl-10 pr-3 text-sm text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-muted)] focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <OrderFilters
          period={list.period}
          onPeriodChange={list.setPeriod}
          status={list.status}
          paymentStatus={list.paymentStatus}
          onStatusChange={list.setStatus}
          onPaymentStatusChange={list.setPaymentStatus}
        />
      </div>

      {list.query.isFetching && (
        <div className="mt-3 text-xs text-[var(--color-text-muted)]">Atualizando...</div>
      )}
    </section>
  );
}

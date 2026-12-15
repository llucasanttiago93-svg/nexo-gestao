import { ORDER_STATUS_TABS } from "@/features/orders/orders.constants";

import type { OrderStatusFilter } from "@/features/orders/orders.types";

interface OrderStatusTabsProps {
  value: OrderStatusFilter;
  onChange: (value: OrderStatusFilter) => void;
}

/** Abas de situação (Em aberto, Enviados...): um clique troca a lista. */
export function OrderStatusTabs({ value, onChange }: OrderStatusTabsProps) {
  return (
    <div role="tablist" aria-label="Situação do pedido" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
      {ORDER_STATUS_TABS.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`h-9 shrink-0 rounded-lg px-3.5 text-sm font-medium transition ${
              active ? "bg-blue-600 text-white shadow-sm" : "text-[var(--color-text-secondary)] hover:bg-slate-100 hover:text-[var(--color-text-primary)]"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

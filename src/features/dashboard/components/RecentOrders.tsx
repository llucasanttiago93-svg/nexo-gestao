import { ArrowUpRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { RecentOrdersMobileList } from "@/features/dashboard/components/RecentOrdersMobileList";
import { RecentOrdersTable } from "@/features/dashboard/components/RecentOrdersTable";

import type { DashboardOrder } from "@/features/dashboard/dashboard.types";

interface RecentOrdersProps {
  orders: DashboardOrder[];
}

function RecentOrdersEmpty() {
  return (
    <div className="flex min-h-48 items-center justify-center px-5 text-center">
      <div>
        <p className="text-sm font-medium text-[var(--color-text-primary)]">Nenhum pedido ainda</p>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Faça uma venda no PDV ou crie um pedido em Pedidos. As últimas vendas aparecem aqui.
        </p>
      </div>
    </div>
  );
}

export function RecentOrders({ orders }: RecentOrdersProps) {
  const navigate = useNavigate();
  const openOrder = (orderId: string) => navigate(`/orders/${orderId}`);

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Pedidos recentes</h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Últimas vendas realizadas.</p>
        </div>

        <Link
          to="/orders"
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
        >
          Ver todos
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {orders.length === 0 ? (
        <RecentOrdersEmpty />
      ) : (
        <>
          <RecentOrdersTable orders={orders} onOpen={openOrder} />
          <RecentOrdersMobileList orders={orders} onOpen={openOrder} />
        </>
      )}
    </section>
  );
}

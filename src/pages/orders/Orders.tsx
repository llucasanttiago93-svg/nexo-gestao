import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { PageTitle } from "@/components/ui/PageTitle";
import { Pagination } from "@/components/ui/Pagination";

import { OrderMobileList } from "@/features/orders/components/OrderMobileList";
import { OrdersToolbar } from "@/features/orders/components/OrdersToolbar";
import { OrderTable } from "@/features/orders/components/OrderTable";
import { useOrdersList } from "@/features/orders/hooks/useOrdersList";
import { Can } from "@/features/permissions/components/Can";

export function Orders() {
  const navigate = useNavigate();
  const list = useOrdersList();
  const { data, isLoading, isFetching, isError, error, refetch } = list.query;

  const openOrder = (id: string) => navigate(`/orders/${id}`);

  if (isLoading) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <div>
          <div className="h-7 w-32 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-5 w-64 animate-pulse rounded bg-slate-100" />
        </div>

        <div className="h-24 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-xl bg-white" />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorPanel title="Não foi possível carregar os pedidos" error={error} onRetry={() => void refetch()} showHomeLink />
    );
  }

  const hasOrders = data.orders.length > 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <PageTitle
          title="Pedidos"
          description={`Hoje é ${new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.`}
        />

        <Can permission="orders.create">
          <button
            type="button"
            onClick={() => navigate("/orders/new")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={17} />
            Novo pedido
          </button>
        </Can>
      </section>

      <OrdersToolbar list={list} />

      <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-[var(--shadow-sm)]">
        {hasOrders ? (
          <>
            <div className="hidden md:block">
              <OrderTable orders={data.orders} onView={openOrder} />
            </div>
            <OrderMobileList orders={data.orders} onView={openOrder} />

            <Pagination
              itemLabel="pedidos"
              page={data.page}
              totalPages={data.totalPages}
              totalItems={data.total}
              pageSize={data.pageSize}
              isFetching={isFetching}
              onPageChange={list.setPage}
            />
          </>
        ) : (
          <div className="flex min-h-72 items-center justify-center px-5 text-center">
            <div>
              <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
                {list.status === "pending" ? "Nenhum pedido em aberto" : "Nenhum pedido encontrado"}
              </h2>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {list.status === "pending" ? "Nenhum pedido em aberto nesse período. Para ver outros, mude a data ou a situação no filtro." : "Nenhum pedido com esses filtros. Mude a data ou a situação."}
              </p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

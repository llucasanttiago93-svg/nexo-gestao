import { useNavigate, useParams } from "react-router-dom";

import { OrderDetailsHeader } from "@/features/orders/components/order-details/OrderDetailsHeader";
import { OrderFinancialSummary } from "@/features/orders/components/order-details/OrderFinancialSummary";
import { OrderItemsSection } from "@/features/orders/components/order-details/OrderItemsSection";
import { OrderSidebar } from "@/features/orders/components/order-details/OrderSidebar";
import { useOrderDetailsQuery } from "@/features/orders/hooks/orders.queries";
import { OrderInvoiceCard } from "@/features/fiscal/components/order-invoice/OrderInvoiceCard";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";
import { getErrorMessage } from "@/utils/errors";

export function OrderDetails() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError, error } = useOrderDetailsQuery(id);
  const { canAccess } = useModuleAccess();

  const goBack = () => navigate("/orders");

  if (isLoading) {
    return (
      <div className="space-y-5 sm:space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />

        <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
          <div className="h-96 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-64 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="rounded-xl border border-red-100 bg-red-50 p-6">
        <h2 className="text-base font-semibold text-red-800">
          Não foi possível carregar o pedido
        </h2>

        <p className="mt-2 text-sm text-red-700">
          {getErrorMessage(error, "O pedido não foi encontrado.")}
        </p>

        <button
          type="button"
          onClick={goBack}
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-medium text-white transition hover:opacity-90"
        >
          Voltar para pedidos
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <OrderDetailsHeader order={order} onBack={goBack} />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <OrderItemsSection items={order.items} />

          {order.notes && (
            <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
              <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Observações</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                {order.notes}
              </p>
            </section>
          )}

          <OrderFinancialSummary order={order} />
        </div>

        <div className="space-y-5">
          <OrderSidebar order={order} />
          {canAccess("invoices") && <OrderInvoiceCard orderId={order.id} />}
        </div>
      </div>
    </div>
  );
}

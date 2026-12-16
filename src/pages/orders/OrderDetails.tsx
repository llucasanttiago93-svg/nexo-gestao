import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { useNavigate, useParams } from "react-router-dom";

import { OrderDetailsHeader } from "@/features/orders/components/order-details/OrderDetailsHeader";
import { OrderDocumentActions } from "@/features/orders/components/order-details/OrderDocumentActions";
import { OrderFinancialSummary } from "@/features/orders/components/order-details/OrderFinancialSummary";
import { OrderOpenActions } from "@/features/orders/components/order-details/OrderOpenActions";
import { OrderItemsSection } from "@/features/orders/components/order-details/OrderItemsSection";
import { OrderSidebar } from "@/features/orders/components/order-details/OrderSidebar";
import { useOrderDetailsQuery } from "@/features/orders/hooks/orders.queries";
import { canChargeOrder } from "@/features/orders/orders.rules";
import { PixChargeButton } from "@/features/pix/components/PixChargeButton";
import { OrderBillingCard } from "@/features/finance/components/order-billing/OrderBillingCard";
import { Can } from "@/features/permissions/components/Can";
import { OrderInvoiceCard } from "@/features/fiscal/components/order-invoice/OrderInvoiceCard";
import { OrderReturnsSection } from "@/features/returns/components/OrderReturnsSection";
import { OrderShippingCard } from "@/features/shipping/components/order-shipping/OrderShippingCard";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

export function OrderDetails() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading, isError, error, refetch } = useOrderDetailsQuery(id);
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
      <div className="space-y-3">
        <ErrorPanel title="Não foi possível carregar o pedido" error={error ?? new Error("O pedido não foi encontrado.")} onRetry={() => void refetch()} />
        <button type="button" onClick={goBack} className="text-sm font-medium text-[var(--color-primary)]">
          Voltar para pedidos
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <OrderDetailsHeader order={order} />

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
          {/* Envio e nota ficam no meio, onde há espaço; a coluna da direita fica com cliente e dinheiro. */}
          <OrderShippingCard order={order} />
          {canAccess("invoices") && <OrderInvoiceCard orderId={order.id} />}
          <OrderReturnsSection order={order} />
        </div>

        <div className="space-y-5">
          <OrderOpenActions order={order} />
          <OrderDocumentActions order={order} />
          <OrderSidebar order={order} />
          {canAccess("finance") && (
            <Can permission="finance.view">
              <OrderBillingCard order={order} />
            </Can>
          )}
          {canChargeOrder(order) && (
            <PixChargeButton
              className="w-full"
              amount={order.total}
              reference={`PEDIDO${order.orderNumber}`}
              title={`Pedido #${order.orderNumber}`}
            />
          )}
        </div>
      </div>
    </div>
  );
}

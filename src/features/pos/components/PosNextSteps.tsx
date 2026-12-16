import { OrderInvoiceCard } from "@/features/fiscal/components/order-invoice/OrderInvoiceCard";
import { useOrderDetailsQuery } from "@/features/orders/hooks/orders.queries";
import { OrderShippingCard } from "@/features/shipping/components/order-shipping/OrderShippingCard";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

/** Venda com entrega finalizada: nota fiscal (se precisar) e depois a etiqueta, sem sair do caixa. */
export function PosNextSteps({ orderId }: { orderId: string }) {
  const { data: order, isError, refetch } = useOrderDetailsQuery(orderId);
  const { canAccess } = useModuleAccess();

  if (isError) {
    return (
      <p className="text-sm text-red-700">
        Não deu para carregar o envio deste pedido. <button type="button" onClick={() => void refetch()} className="font-medium underline">Tentar de novo</button>
      </p>
    );
  }
  if (!order) return null;

  return (
    <section aria-label="Próximos passos da entrega" className="space-y-3">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Agora, prepare o envio</h2>
        <p className="text-sm text-slate-600">
          {canAccess("invoices") ? "Se for emitir nota fiscal, emita antes da etiqueta. Sem nota, a etiqueta vai com a declaração de conteúdo." : "Gere a etiqueta de envio do pedido."}
        </p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {canAccess("invoices") && <OrderInvoiceCard orderId={order.id} />}
        <OrderShippingCard order={order} />
      </div>
    </section>
  );
}

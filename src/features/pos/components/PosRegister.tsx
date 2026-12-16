import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PixChargeButton } from "@/features/pix/components/PixChargeButton";
import { QuickReceiptButton } from "@/features/fiscal/components/pos-receipt/QuickReceiptButton";
import { PosActionBar } from "@/features/pos/components/PosActionBar";
import { PosCustomerTab } from "@/features/pos/components/PosCustomerTab";
import { PosNextSteps } from "@/features/pos/components/PosNextSteps";
import { PosNotices } from "@/features/pos/components/PosNotices";
import { PosOpenOrders } from "@/features/pos/components/PosOpenOrders";
import { PosPaymentTab } from "@/features/pos/components/PosPaymentTab";
import { PosProductTab } from "@/features/pos/components/PosProductTab";
import { PosSaleDone } from "@/features/pos/components/PosSaleDone";
import { PosShortcutsHint } from "@/features/pos/components/PosShortcutsHint";
import { PosStepTabs } from "@/features/pos/components/PosStepTabs";
import { PosSummary } from "@/features/pos/components/PosSummary";
import { POS_CARD } from "@/features/pos/components/pos.styles";
import { usePosOrderParam } from "@/features/pos/hooks/usePosOrderParam";
import { usePosSale, type PosSale } from "@/features/pos/hooks/usePosSale";
import { usePosShortcutRefs, usePosShortcuts } from "@/features/pos/hooks/usePosShortcuts";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

interface PosRegisterProps {
  sessionId: string;
  /** Pedido em aberto para abrir já no caixa (vindo da tela do pedido). */
  initialOrderId: string | null;
  onInitialOrderOpened: () => void;
}

/** Última venda: recibo, nota de balcão, Pix e, se vai entregar, o passo a passo do envio. */
function LastSale({ sale }: { sale: PosSale }) {
  const { canAccess } = useModuleAccess();
  const lastSale = sale.checkout.lastSale;
  if (!lastSale) return null;
  return (
    <div className="space-y-3">
      <PosSaleDone sale={lastSale} onNewSale={sale.checkout.dismissLastSale} />
      <div className="flex flex-wrap gap-2">
        {canAccess("invoices") && lastSale.shipping === 0 && <QuickReceiptButton key={lastSale.orderId} orderId={lastSale.orderId} />}
        <PixChargeButton amount={lastSale.total} reference={`PDV${lastSale.orderNumber}`} title={`Venda #${lastSale.orderNumber}`} />
      </div>
      {lastSale.shipping > 0 && <PosNextSteps key={lastSale.orderId} orderId={lastSale.orderId} />}
    </div>
  );
}

function TabContent({ sale, refs }: { sale: PosSale; refs: ReturnType<typeof usePosShortcutRefs> }) {
  const { cart, checkout } = sale;
  if (sale.tab === "customer") return <PosCustomerTab checkout={checkout} customers={sale.customers} />;
  if (sale.tab === "payment") {
    const customerZip = sale.customers.find((customer) => customer.id === checkout.customerId)?.zipCode ?? "";
    return <PosPaymentTab checkout={checkout} items={cart.items} subtotal={cart.subtotal} customerZip={customerZip} discountRef={refs.discountRef} />;
  }
  return <PosProductTab cart={cart} picker={sale.picker} searchRef={refs.searchRef} />;
}

/** Caixa aberto: abas (produto, cliente, pagamento), itens e totais, pedidos em aberto ao lado. */
export function PosRegister({ sessionId, initialOrderId, onInitialOrderOpened }: PosRegisterProps) {
  const sale = usePosSale(sessionId);
  const refs = usePosShortcutRefs();
  usePosOrderParam({ orderId: initialOrderId, ready: Boolean(sale.dataQuery.data), open: sale.reopen.reopen, onOpened: onInitialOrderOpened });

  usePosShortcuts({
    enabled: true,
    onFinish: sale.advance,
    onMethod: (method) => { sale.setTab("payment"); sale.checkout.setMethod(method); },
    onClearSearch: sale.cart.clearSearch,
    onTab: sale.setTab,
    onDiscount: () => { sale.setTab("payment"); sale.checkout.setPaymentStep("method"); },
  }, refs);

  return (
    <div className="space-y-5">
      <LastSale sale={sale} />
      <PosNotices sale={sale} />
      {sale.dataQuery.isError && (
        <ErrorPanel title="Não foi possível carregar os produtos" error={sale.dataQuery.error} onRetry={() => void sale.dataQuery.refetch()} />
      )}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_220px]">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="grid divide-y divide-slate-100 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <section className="min-w-0 space-y-4 p-4 sm:p-5">
              <PosStepTabs value={sale.tab} onChange={sale.setTab} />
              <TabContent sale={sale} refs={refs} />
              <PosShortcutsHint />
            </section>
            <section className="min-w-0 p-4 sm:p-5">
              <PosSummary sale={sale} />
            </section>
          </div>
          <div className="rounded-b-xl border-t border-slate-200 bg-white p-4 sm:p-5 lg:sticky lg:bottom-0">
            <PosActionBar sale={sale} />
          </div>
        </div>
        <aside className={`${POS_CARD} xl:self-start`}>
          <PosOpenOrders sale={sale} />
        </aside>
      </div>
    </div>
  );
}

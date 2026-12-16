import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { useFillViewportHeight } from "@/hooks/useFillViewportHeight";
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
  if (sale.tab === "payment") return <PosPaymentTab sale={sale} discountRef={refs.discountRef} />;
  return <PosProductTab cart={cart} picker={sale.picker} searchRef={refs.searchRef} />;
}

/** Caixa aberto: abas (produto, cliente, pagamento), itens e totais, pedidos em aberto ao lado. */
export function PosRegister({ sessionId, initialOrderId, onInitialOrderOpened }: PosRegisterProps) {
  const sale = usePosSale(sessionId);
  const refs = usePosShortcutRefs();
  // Do notebook para cima (1280px) a página não rola: cada parte rola por dentro e o total fica sempre à vista.
  const { setElement, style: fillStyle } = useFillViewportHeight(1280, 32);
  usePosOrderParam({ orderId: initialOrderId, ready: Boolean(sale.dataQuery.data), open: sale.reopen.reopen, onOpened: onInitialOrderOpened });

  usePosShortcuts({
    enabled: true,
    onFinish: sale.finish,
    onClearSearch: sale.cart.clearSearch,
    onTab: sale.setTab,
    onDiscount: () => sale.setTab("payment"),
  }, refs);

  return (
    <div ref={setElement} style={fillStyle} className="space-y-5 xl:flex xl:flex-col xl:gap-4 xl:space-y-0">
      <div className="space-y-5 xl:max-h-[45%] xl:shrink-0 xl:overflow-y-auto empty:hidden">
        <LastSale sale={sale} />
        <PosNotices sale={sale} />
        {sale.dataQuery.isError && (
          <ErrorPanel title="Não foi possível carregar os produtos" error={sale.dataQuery.error} onRetry={() => void sale.dataQuery.refetch()} />
        )}
      </div>

      <div className="grid gap-5 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_220px] xl:grid-rows-[minmax(0,1fr)]">
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm xl:flex xl:min-h-0 xl:flex-col">
          <div className="grid divide-y divide-slate-100 lg:grid-cols-2 lg:divide-x lg:divide-y-0 xl:min-h-0 xl:flex-1 xl:grid-rows-[minmax(0,1fr)]">
            <section className="min-w-0 space-y-4 p-4 sm:p-5 xl:flex xl:min-h-0 xl:flex-col xl:gap-4 xl:space-y-0">
              <PosStepTabs value={sale.tab} onChange={sale.setTab} />
              <div className="xl:-mx-1 xl:min-h-0 xl:flex-1 xl:overflow-y-auto xl:px-1 xl:pb-1">
                <TabContent sale={sale} refs={refs} />
              </div>
              <PosShortcutsHint />
            </section>
            <section className="min-w-0 p-4 sm:p-5 xl:flex xl:min-h-0 xl:flex-col">
              <PosSummary sale={sale} />
            </section>
          </div>
          <div className="rounded-b-xl border-t border-slate-200 bg-white p-4 sm:p-5 xl:shrink-0 xl:py-3">
            <PosActionBar sale={sale} />
          </div>
        </div>
        <aside className={`${POS_CARD} xl:flex xl:min-h-0 xl:flex-col`}>
          <PosOpenOrders sale={sale} />
        </aside>
      </div>
    </div>
  );
}

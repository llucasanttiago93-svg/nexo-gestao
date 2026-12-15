import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PixChargeButton } from "@/features/pix/components/PixChargeButton";
import { QuickReceiptButton } from "@/features/fiscal/components/pos-receipt/QuickReceiptButton";
import { useOrderCreateDataQuery } from "@/features/orders/hooks/orders.queries";
import { PosCart } from "@/features/pos/components/PosCart";
import { PosCheckoutPanel } from "@/features/pos/components/PosCheckoutPanel";
import { PosProductSearch } from "@/features/pos/components/PosProductSearch";
import { PosSaleDone } from "@/features/pos/components/PosSaleDone";
import { PosShortcutsHint } from "@/features/pos/components/PosShortcutsHint";
import { usePosCart } from "@/features/pos/hooks/usePosCart";
import { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";
import { usePosShortcutRefs, usePosShortcuts } from "@/features/pos/hooks/usePosShortcuts";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

const CARD = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

/** Área de venda do caixa aberto: busca, carrinho, pagamento e o aviso da última venda. */
export function PosRegister({ sessionId }: { sessionId: string }) {
  const dataQuery = useOrderCreateDataQuery();
  const customers = dataQuery.data?.customers ?? [];
  const cart = usePosCart(dataQuery.data?.products ?? []);
  const checkout = usePosCheckout(cart, sessionId);
  const { canAccess } = useModuleAccess();
  const refs = usePosShortcutRefs();
  const canSell = cart.items.length > 0 && !checkout.isFinishing;

  const finish = () => {
    if (!canSell) return;
    const customer = customers.find((item) => item.id === checkout.customerId);
    void checkout.finish(customer?.name ?? null);
  };

  usePosShortcuts({ enabled: true, onFinish: finish, onMethod: checkout.setMethod, onClearSearch: cart.clearSearch }, refs);

  const lastSale = checkout.lastSale;

  return (
    <div className="space-y-5">
      {lastSale && (
        <div className="space-y-3">
          <PosSaleDone sale={lastSale} onNewSale={checkout.dismissLastSale} />
          <div className="flex flex-wrap gap-2">
            {canAccess("invoices") && <QuickReceiptButton key={lastSale.orderId} orderId={lastSale.orderId} />}
            <PixChargeButton amount={lastSale.total} reference={`PDV${lastSale.orderNumber}`} title={`Venda #${lastSale.orderNumber}`} />
          </div>
        </div>
      )}

      {dataQuery.isError && (
        <ErrorPanel title="Não foi possível carregar os produtos" error={dataQuery.error} onRetry={() => void dataQuery.refetch()} />
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <section className={`${CARD} space-y-4`}>
          <PosProductSearch
            term={cart.term}
            results={cart.results}
            warning={cart.warning}
            onTermChange={cart.setTerm}
            onSubmit={cart.addFirstResult}
            onPick={cart.addProduct}
            inputRef={refs.searchRef}
            quantityHint={cart.quantityHint}
          />
          <PosCart items={cart.items} stockOf={cart.stockOf} onQuantityChange={cart.changeQuantity} onRemove={cart.removeItem} />
          <PosShortcutsHint />
        </section>

        <aside className={`${CARD} lg:sticky lg:top-4 lg:self-start`}>
          <PosCheckoutPanel
            checkout={checkout}
            subtotal={cart.subtotal}
            items={cart.items}
            hasItems={cart.items.length > 0}
            canSell={canSell}
            customers={customers}
            discountRef={refs.discountRef}
            onFinish={finish}
          />
        </aside>
      </div>
    </div>
  );
}

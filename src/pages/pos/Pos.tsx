import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { PageTitle } from "@/components/ui/PageTitle";
import { PixChargeButton } from "@/features/pix/components/PixChargeButton";
import { QuickReceiptButton } from "@/features/fiscal/components/pos-receipt/QuickReceiptButton";
import { useOrderCreateDataQuery } from "@/features/orders/hooks/orders.queries";
import { PosCart } from "@/features/pos/components/PosCart";
import { PosCheckoutPanel } from "@/features/pos/components/PosCheckoutPanel";
import { PosProductSearch } from "@/features/pos/components/PosProductSearch";
import { PosSaleDone } from "@/features/pos/components/PosSaleDone";
import { usePosCart } from "@/features/pos/hooks/usePosCart";
import { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

const CARD = "rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5";

export function Pos() {
  const dataQuery = useOrderCreateDataQuery();
  const cart = usePosCart(dataQuery.data?.products ?? []);
  const checkout = usePosCheckout(cart);
  const { canAccess } = useModuleAccess();

  return (
    <div className="space-y-5">
      <PageTitle title="PDV" description="Frente de caixa: venda rápida no balcão." />

      {checkout.lastSale && <PosSaleDone sale={checkout.lastSale} onNewSale={checkout.dismissLastSale} />}
      {checkout.lastSale && canAccess("invoices") && (
        <QuickReceiptButton key={checkout.lastSale.orderId} orderId={checkout.lastSale.orderId} />
      )}
      {checkout.lastSale && (
        <PixChargeButton
          amount={checkout.lastSale.total}
          reference={`PDV${checkout.lastSale.orderNumber}`}
          title={`Venda #${checkout.lastSale.orderNumber}`}
        />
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
          />
          <PosCart
            items={cart.items}
            stockOf={cart.stockOf}
            onQuantityChange={cart.changeQuantity}
            onRemove={cart.removeItem}
          />
        </section>

        <aside className={`${CARD} lg:sticky lg:top-4 lg:self-start`}>
          <PosCheckoutPanel
            checkout={checkout}
            subtotal={cart.subtotal}
            hasItems={cart.items.length > 0}
            customers={dataQuery.data?.customers ?? []}
          />
        </aside>
      </div>
    </div>
  );
}

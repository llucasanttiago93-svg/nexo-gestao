import { Package } from "lucide-react";

import { AddProductPanel } from "@/features/orders/components/order-create/AddProductPanel";
import { CartItemsMobileList } from "@/features/orders/components/order-create/CartItemsMobileList";
import { CartItemsTable } from "@/features/orders/components/order-create/CartItemsTable";
import { OrderSectionHeader } from "@/features/orders/components/order-create/OrderSectionHeader";

import type { useOrderCart } from "@/features/orders/hooks/useOrderCart";

type OrderCart = ReturnType<typeof useOrderCart>;

function EmptyCart() {
  return (
    <div className="px-4 py-12 text-center sm:px-5">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
        <Package size={22} />
      </div>

      <p className="mt-3 text-sm font-medium text-[var(--color-text-primary)]">
        Nenhum produto adicionado
      </p>

      <p className="mt-1 text-sm text-[var(--color-text-muted)]">
        Selecione um produto acima para começar.
      </p>
    </div>
  );
}

export function ProductsSection({ cart }: { cart: OrderCart }) {
  const hasItems = cart.items.length > 0;

  return (
    <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
      <div className="border-b border-[var(--color-border-light)] p-4 sm:p-5">
        <OrderSectionHeader
          icon={Package}
          iconClassName="bg-purple-50 text-purple-600"
          title="Produtos"
          description="Adicione os produtos que fazem parte do pedido."
        />

        <AddProductPanel cart={cart} />
      </div>

      {hasItems ? <CartItemsTable cart={cart} /> : <EmptyCart />}
      {hasItems && <CartItemsMobileList cart={cart} />}
    </section>
  );
}

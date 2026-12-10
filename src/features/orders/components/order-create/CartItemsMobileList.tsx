import { Trash2 } from "lucide-react";

import { QuantityStepper } from "@/features/orders/components/order-create/QuantityStepper";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { useOrderCart } from "@/features/orders/hooks/useOrderCart";

type OrderCart = ReturnType<typeof useOrderCart>;

/** Itens do pedido em cartões (celular). */
export function CartItemsMobileList({ cart }: { cart: OrderCart }) {
  const { formatCurrency } = useSettings();

  return (
    <div className="divide-y divide-[var(--color-border-light)] md:hidden">
      {cart.items.map((item) => (
        <div key={item.productId} className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--color-text-primary)]">
                {item.productName}
              </p>
              <p className="mt-1 text-xs text-[var(--color-text-muted)]">Código: {item.sku}</p>
            </div>

            <button
              type="button"
              onClick={() => cart.removeItem(item.productId)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              aria-label={`Remover ${item.productName}`}
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <p className="text-xs text-[var(--color-text-muted)]">Estoque</p>
              <p className="mt-1 text-sm font-medium text-[var(--color-text-primary)]">
                {cart.stockOf(item.productId) ?? 0}
              </p>
            </div>

            <div>
              <label
                htmlFor={`quantity-${item.productId}`}
                className="text-xs text-[var(--color-text-muted)]"
              >
                Quantidade
              </label>

              <QuantityStepper
                id={`quantity-${item.productId}`}
                value={item.quantity}
                max={cart.stockOf(item.productId) ?? 1}
                onChange={(value) => cart.changeItemQuantity(item.productId, value)}
                labelSuffix={` de ${item.productName}`}
                className="mt-1 h-9"
                buttonClassName="w-9 text-slate-500"
                inputClassName="px-1 font-medium focus:ring-0"
                iconSize={14}
              />
            </div>

            <div className="text-right">
              <p className="text-xs text-[var(--color-text-muted)]">Total</p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-text-primary)]">
                {formatCurrency(item.totalPrice)}
              </p>
            </div>
          </div>

          <p className="mt-3 text-xs text-[var(--color-text-muted)]">
            {formatCurrency(item.unitPrice)} por unidade
          </p>
        </div>
      ))}
    </div>
  );
}

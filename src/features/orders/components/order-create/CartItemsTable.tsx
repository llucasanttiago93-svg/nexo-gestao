import { Trash2 } from "lucide-react";

import { QuantityStepper } from "@/features/orders/components/order-create/QuantityStepper";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { useOrderCart } from "@/features/orders/hooks/useOrderCart";

type OrderCart = ReturnType<typeof useOrderCart>;

const HEADER_CLASS =
  "px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]";

/** Itens do pedido em tabela (telas médias e grandes). */
export function CartItemsTable({ cart }: { cart: OrderCart }) {
  const { formatCurrency } = useSettings();

  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[700px]">
        <thead>
          <tr className="border-b border-[var(--color-border-light)] bg-slate-50">
            <th className={`${HEADER_CLASS} text-left`}>Produto</th>
            <th className={`${HEADER_CLASS} text-center`}>Estoque</th>
            <th className={`${HEADER_CLASS} text-center`}>Quantidade</th>
            <th className={`${HEADER_CLASS} text-right`}>Unitário</th>
            <th className={`${HEADER_CLASS} text-right`}>Total</th>
            <th className="w-12 px-3 py-3" />
          </tr>
        </thead>

        <tbody>
          {cart.items.map((item) => (
            <tr
              key={item.productId}
              className="border-b border-[var(--color-border-light)] last:border-b-0"
            >
              <td className="px-5 py-4">
                <p className="text-sm font-medium text-[var(--color-text-primary)]">
                  {item.productName}
                </p>
                <p className="mt-1 text-xs text-[var(--color-text-muted)]">Código: {item.sku}</p>
              </td>

              <td className="px-5 py-4 text-center text-sm text-[var(--color-text-secondary)]">
                {cart.stockOf(item.productId) ?? 0}
              </td>

              <td className="px-5 py-4">
                <QuantityStepper
                  value={item.quantity}
                  max={cart.stockOf(item.productId) ?? 1}
                  onChange={(value) => cart.changeItemQuantity(item.productId, value)}
                  labelSuffix={` de ${item.productName}`}
                  className="mx-auto h-9 w-28"
                  buttonClassName="w-9 text-slate-500"
                  inputClassName="px-1 font-medium focus:ring-0"
                  iconSize={15}
                />
              </td>

              <td className="px-5 py-4 text-right text-sm text-[var(--color-text-secondary)]">
                {formatCurrency(item.unitPrice)}
              </td>

              <td className="px-5 py-4 text-right text-sm font-semibold text-[var(--color-text-primary)]">
                {formatCurrency(item.totalPrice)}
              </td>

              <td className="px-3 py-4 text-center">
                <button
                  type="button"
                  onClick={() => cart.removeItem(item.productId)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                  aria-label={`Remover ${item.productName}`}
                >
                  <Trash2 size={16} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

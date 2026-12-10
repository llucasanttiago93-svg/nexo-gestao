import { Plus } from "lucide-react";

import { QuantityStepper } from "@/features/orders/components/order-create/QuantityStepper";
import {
  ORDER_LABEL_CLASS,
  ORDER_SELECT_CLASS,
} from "@/features/orders/components/order-create/order-create.styles";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { useOrderCart } from "@/features/orders/hooks/useOrderCart";

type OrderCart = ReturnType<typeof useOrderCart>;

/** Escolha de produto + quantidade + botão "Adicionar". */
export function AddProductPanel({ cart }: { cart: OrderCart }) {
  const { formatCurrency } = useSettings();
  const { selection } = cart;

  return (
    <div className="mt-5 space-y-3">
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_180px_auto]">
        <div>
          <label htmlFor="product" className={ORDER_LABEL_CLASS}>Produto</label>

          <select
            id="product"
            value={selection.productId}
            onChange={(event) => cart.selectProduct(event.target.value)}
            className={ORDER_SELECT_CLASS}
          >
            <option value="">Selecione um produto</option>

            {cart.addableProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} — {formatCurrency(product.price)} — estoque:{" "}
                {cart.availableStockOf(product)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="product-quantity" className={ORDER_LABEL_CLASS}>Quantidade</label>

          <QuantityStepper
            id="product-quantity"
            value={selection.quantity}
            max={selection.maxQuantity}
            onChange={cart.changeSelectedQuantity}
            incrementDisabled={!selection.productId}
            className="h-11"
            buttonClassName="w-10 text-[var(--color-text-secondary)]"
            inputClassName="px-2 font-semibold text-[var(--color-text-primary)]"
            iconSize={16}
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={cart.addSelected}
            disabled={!selection.productId}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
          >
            <Plus size={17} />
            Adicionar
          </button>
        </div>
      </div>

      <p className="text-xs leading-5 text-[var(--color-text-muted)]">
        Selecione o produto, informe a quantidade e adicione ao pedido.
      </p>
    </div>
  );
}

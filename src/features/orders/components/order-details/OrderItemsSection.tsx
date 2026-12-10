import { Package } from "lucide-react";


import type { OrderItem } from "@/features/orders/orders.types";
import { useSettings } from "@/features/settings/hooks/useSettings";

const HEADER_CLASS =
  "px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[var(--color-text-muted)]";

function ItemName({ item }: { item: OrderItem }) {
  return (
    <>
      <p className="text-sm font-medium text-[var(--color-text-primary)]">{item.productName}</p>

      {item.sku && (
        <p className="mt-1 text-xs text-[var(--color-text-muted)]">Código: {item.sku}</p>
      )}
    </>
  );
}

function ItemsTable({ items }: { items: OrderItem[] }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[650px]">
        <thead>
          <tr className="border-b border-[var(--color-border-light)] bg-slate-50">
            <th className={`${HEADER_CLASS} text-left`}>Produto</th>
            <th className={`${HEADER_CLASS} text-center`}>Qtd.</th>
            <th className={`${HEADER_CLASS} text-right`}>Unitário</th>
            <th className={`${HEADER_CLASS} text-right`}>Total</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-[var(--color-border-light)] last:border-b-0">
              <td className="px-5 py-4">
                <ItemName item={item} />
              </td>
              <td className="px-5 py-4 text-center text-sm text-[var(--color-text-secondary)]">
                {item.quantity}
              </td>
              <td className="px-5 py-4 text-right text-sm text-[var(--color-text-secondary)]">
                {formatCurrency(item.unitPrice)}
              </td>
              <td className="px-5 py-4 text-right text-sm font-semibold text-[var(--color-text-primary)]">
                {formatCurrency(item.totalPrice)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ItemsMobileList({ items }: { items: OrderItem[] }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="divide-y divide-[var(--color-border-light)] md:hidden">
      {items.map((item) => (
        <div key={item.id} className="px-4 py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <ItemName item={item} />
            </div>

            <p className="shrink-0 text-sm font-semibold text-[var(--color-text-primary)]">
              {formatCurrency(item.totalPrice)}
            </p>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
            <span>
              {item.quantity} x {formatCurrency(item.unitPrice)}
            </span>
            <span>Total: {formatCurrency(item.totalPrice)}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderItemsSection({ items }: { items: OrderItem[] }) {
  return (
    <section className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-[var(--color-border-light)] px-4 py-4 sm:px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Package size={18} />
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Produtos</h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            {items.length} {items.length === 1 ? "item" : "itens"} no pedido
          </p>
        </div>
      </div>

      <ItemsTable items={items} />
      <ItemsMobileList items={items} />
    </section>
  );
}

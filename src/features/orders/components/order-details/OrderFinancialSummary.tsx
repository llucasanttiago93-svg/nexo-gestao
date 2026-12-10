import { formatBRL } from "@/features/orders/components/order-details/order-details.format";

import type { Order } from "@/features/orders/orders.types";

function SummaryRow({ label, value, valueClassName }: { label: string; value: string; valueClassName: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-[var(--color-text-secondary)]">{label}</span>
      <span className={`font-medium ${valueClassName}`}>{value}</span>
    </div>
  );
}

export function OrderFinancialSummary({ order }: { order: Order }) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Resumo financeiro</h2>

      <div className="mt-4 space-y-3 text-sm">
        <SummaryRow label="Subtotal" value={formatBRL(order.subtotal)} valueClassName="text-[var(--color-text-primary)]" />
        <SummaryRow label="Desconto" value={`- ${formatBRL(order.discount)}`} valueClassName="text-green-600" />
        <SummaryRow label="Frete" value={formatBRL(order.shipping)} valueClassName="text-[var(--color-text-primary)]" />

        <div className="border-t border-[var(--color-border-light)] pt-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-base font-semibold text-[var(--color-text-primary)]">Total</span>
            <span className="text-xl font-bold text-[var(--color-text-primary)]">
              {formatBRL(order.total)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

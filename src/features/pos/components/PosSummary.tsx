import { PosCart } from "@/features/pos/components/PosCart";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";
import type { PosSale } from "@/features/pos/hooks/usePosSale";

type Tone = "normal" | "strong" | "good" | "warn";

const TONES: Record<Tone, string> = {
  normal: "text-sm text-slate-600",
  strong: "text-2xl font-bold text-slate-900",
  good: "text-base font-semibold text-green-700",
  warn: "text-base font-semibold text-amber-700",
};

function TotalRow({ label, value, tone = "normal" }: { label: string; value: string; tone?: Tone }) {
  return (
    <div className={`flex items-baseline justify-between ${TONES[tone]}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function Totals({ checkout, subtotal, hasItems }: { checkout: PosCheckout; subtotal: number; hasItems: boolean }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="space-y-1.5 border-t border-slate-100 pt-4">
      <TotalRow label="Subtotal" value={formatCurrency(subtotal)} />
      {checkout.discount > 0 && <TotalRow label="Desconto" value={`- ${formatCurrency(checkout.discount)}`} />}
      {checkout.shipping > 0 && <TotalRow label="Frete" value={formatCurrency(checkout.shipping)} />}
      <TotalRow label="Total" value={formatCurrency(checkout.total)} tone="strong" />
      {hasItems && checkout.remaining > 0 && <TotalRow label="Falta receber" value={formatCurrency(checkout.remaining)} tone="warn" />}
      {checkout.change > 0 && <TotalRow label="Troco" value={formatCurrency(checkout.change)} tone="good" />}
    </div>
  );
}

/** Itens da venda e os totais: fica sempre à vista, em qualquer aba. */
export function PosSummary({ sale }: { sale: PosSale }) {
  const { cart, checkout, customerName } = sale;
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900">Itens da venda</h2>
        <span className="truncate text-xs text-slate-500">{customerName ?? "Consumidor final"}</span>
      </div>
      <PosCart items={cart.items} stockOf={cart.stockOf} onQuantityChange={cart.changeQuantity} onRemove={cart.removeItem} />
      <Totals checkout={checkout} subtotal={cart.subtotal} hasItems={sale.hasItems} />
    </div>
  );
}

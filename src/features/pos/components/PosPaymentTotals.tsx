import type { ReactNode } from "react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

export function Box({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </div>
  );
}

export function Value({ value, tone = "text-slate-900" }: { value: string; tone?: string }) {
  return <p className={`flex h-11 items-center truncate rounded-lg bg-slate-50 px-3 text-base font-semibold ${tone}`}>{value}</p>;
}

function Figure({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-[11px] text-slate-500">{label}</dt>
      <dd className={`truncate ${strong ? "text-base font-bold text-slate-900" : "text-sm font-semibold text-slate-700"}`}>{value}</dd>
    </div>
  );
}

/** Faixa fina com a conta da venda: subtotal, desconto, frete e total (o desconto se digita ao lado do frete). */
export function PosPaymentTotals({ checkout, subtotal }: { checkout: PosCheckout; subtotal: number }) {
  const { formatCurrency } = useSettings();
  return (
    <dl aria-label="Totais" className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 px-3 py-2 @lg:grid-cols-4">
      <Figure label="Subtotal" value={formatCurrency(subtotal)} />
      <Figure label="Desconto" value={checkout.discount > 0 ? `− ${formatCurrency(checkout.discount)}` : formatCurrency(0)} />
      <Figure label="Frete" value={formatCurrency(checkout.shippingValue)} />
      <Figure label="Total da venda" value={formatCurrency(checkout.total)} strong />
    </dl>
  );
}

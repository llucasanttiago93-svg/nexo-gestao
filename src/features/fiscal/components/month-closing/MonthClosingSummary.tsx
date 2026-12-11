import { formatCurrency } from "@/features/fiscal/fiscal.format";

import type { ClosingSummary } from "@/features/fiscal/fiscal.closing.rules";

const CARD = "rounded-xl border border-[var(--color-border)] bg-white p-4";

/** Números do mês: quantas notas, quanto vendeu com nota e quantas foram canceladas. */
export function MonthClosingSummary({ summary }: { summary: ClosingSummary }) {
  const items = [
    { label: "Notas autorizadas", value: String(summary.authorizedCount) },
    { label: "Valor das notas autorizadas", value: formatCurrency(summary.authorizedTotal) },
    { label: "Canceladas", value: String(summary.cancelledCount) },
    { label: "NF-e / NFC-e (cupom)", value: `${summary.nfeCount} / ${summary.nfceCount}` },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className={CARD}>
          <p className="text-xs text-[var(--color-text-secondary)]">{item.label}</p>
          <p className="mt-1 text-lg font-semibold text-[var(--color-text-primary)]">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

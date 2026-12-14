import { LearnMore } from "@/components/ui/LearnMore";
import { CARD_CLASS, HINT_CLASS, TITLE_CLASS } from "@/features/dashboard/components/insights/insights.styles";
import { getSalesChannelLabel } from "@/features/orders/orders.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { DashboardInsights } from "@/features/dashboard/dashboard.insights.types";

interface Row {
  key: string;
  label: string;
  detail: string;
  value: number;
}

function RankedList({ title, hint, help, rows, empty }: { title: string; hint: string; help: string; rows: Row[]; empty: string }) {
  const { formatCurrency } = useSettings();
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <section className={CARD_CLASS}>
      <h2 className={TITLE_CLASS}>{title}</h2>
      <p className={HINT_CLASS}>{hint}</p>
      <LearnMore className="mt-1">{help}</LearnMore>
      {rows.length === 0 ? (
        <p className="mt-6 text-sm text-[var(--color-text-secondary)]">{empty}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((row) => (
            <li key={row.key}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="truncate font-medium text-[var(--color-text-primary)]">{row.label}</span>
                <span className="shrink-0 font-semibold">{formatCurrency(row.value)}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-500" style={{ width: `${(row.value / max) * 100}%` }} />
                </div>
                <span className="w-24 shrink-0 text-right text-xs text-[var(--color-text-secondary)]">{row.detail}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Onde vendeu e o que mais vendeu no mês. */
export function DashboardSalesMix({ insights }: { insights: DashboardInsights }) {
  const channels = insights.channels.map((item) => ({
    key: item.channel || "none",
    label: getSalesChannelLabel(item.channel),
    detail: `${item.orders} pedido${item.orders === 1 ? "" : "s"}`,
    value: item.revenue,
  }));
  const products = insights.topProducts.map((item) => ({ key: item.name, label: item.name, detail: `${item.quantity} un.`, value: item.revenue }));

  return (
    <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-6 xl:grid-cols-2">
      <RankedList title="Vendas por canal deste mês" hint="Loja, WhatsApp, site e marketplaces." rows={channels} empty="Nenhuma venda este mês ainda."
        help="Do dia 1 até hoje, quanto cada canal vendeu. O canal é escolhido em “Onde foi a venda?” no pedido; o PDV conta como Loja física. “Não informado” são vendas sem canal (como as antigas do Bling)." />
      <RankedList title="Mais vendidos deste mês" hint="Os 5 produtos que mais faturaram." rows={products} empty="Nenhuma venda este mês ainda."
        help="Do dia 1 até hoje, os produtos que mais trouxeram dinheiro (não os que venderam mais unidades). Bom para saber o que nunca pode faltar no estoque." />
    </section>
  );
}

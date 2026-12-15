import { Link } from "react-router-dom";

import { LearnMore } from "@/components/ui/LearnMore";

import { CARD_CLASS, HINT_CLASS, LINK_CLASS } from "@/features/dashboard/components/insights/insights.styles";
import { calculateGrossProfit } from "@/features/dashboard/dashboard.insights.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { DashboardInsights } from "@/features/dashboard/dashboard.insights.types";

interface TileProps {
  label: string;
  value: string;
  hint: string;
  /** Só quando precisa: complemento curto em "Saiba mais". */
  help?: string;
  link?: { to: string; label: string };
  tone?: "positive" | "negative";
}

function Tile({ label, value, hint, help, link, tone }: TileProps) {
  const color = tone === "negative" ? "text-red-600" : tone === "positive" ? "text-green-700" : "text-[var(--color-text-primary)]";
  return (
    <div className={CARD_CLASS}>
      <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
      <p className={`mt-1 text-2xl font-semibold ${color}`}>{value}</p>
      <p className={HINT_CLASS}>{hint}</p>
      {link && <Link to={link.to} className={`mt-2 inline-block ${LINK_CLASS}`}>{link.label}</Link>}
      {help && <LearnMore className="mt-2">{help}</LearnMore>}
    </div>
  );
}

/** Dinheiro: quanto tem, quanto entra e sai na semana, quanto sobrou no mês; e o que falta enviar. */
export function DashboardMoney({ insights }: { insights: DashboardInsights }) {
  const { formatCurrency } = useSettings();
  const balance = insights.accounts.reduce((sum, account) => sum + account.balance, 0);
  const profit = calculateGrossProfit(insights.monthRevenue, insights.monthCost, insights.monthFees);
  const accounts = insights.accounts.slice(0, 3).map((account) => `${account.name}: ${formatCurrency(account.balance)}`).join(" · ");
  const toShip = (
    <Tile
      label="Pedidos para separar e enviar (agora)"
      value={String(insights.ordersToShip)}
      hint="Ao enviar ou entregar, mude a situação do pedido."
      link={insights.ordersToShip > 0 ? { to: "/orders?status=pending&periodo=todos", label: "Ver pedidos" } : undefined}
    />
  );

  if (!insights.canSeeFinance) return <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{toShip}</section>;

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      <Tile label="Saldo em caixa e bancos (agora)" value={formatCurrency(balance)} hint={accounts || "Cadastre seus caixas e bancos."} link={{ to: "/finance", label: "Ver contas" }}
        help="Contas que vieram do Bling começam em zero: acerte o saldo em Financeiro." />
      <Tile label="A receber nos próximos 7 dias" value={formatCurrency(insights.receivableWeek)} hint="Inclui o que já venceu." link={{ to: "/finance/debtors", label: "Quem está devendo" }} />
      <Tile label="A pagar nos próximos 7 dias" value={formatCurrency(insights.payableWeek)} hint="Inclui o que já venceu." link={{ to: "/finance", label: "Ver contas a pagar" }} />
      <Tile
        label="Lucro bruto deste mês"
        value={formatCurrency(profit)}
        hint={`Vendas de ${formatCurrency(insights.monthRevenue)} − custo dos produtos − taxas.`}
        help="Aluguel e outras despesas não entram aqui; o resultado completo fica em Relatórios."
        tone={profit >= 0 ? "positive" : "negative"}
      />
      {toShip}
    </section>
  );
}

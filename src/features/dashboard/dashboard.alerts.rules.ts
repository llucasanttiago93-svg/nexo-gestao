/** Avisos da Visão geral: o que precisa de atenção hoje. Regras puras. */

export interface DueRow {
  amount: number | string;
  paid_amount: number | string;
  due_date: string;
}

export interface DueSummary {
  overdueCount: number;
  overdueTotal: number;
  todayCount: number;
  todayTotal: number;
}

export interface DashboardAlert {
  id: string;
  tone: "danger" | "warning" | "info";
  title: string;
  text: string;
  link: string;
  linkLabel: string;
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Separa o que já venceu do que vence hoje (só o valor que falta pagar). */
export function summarizeDue(rows: DueRow[], today: string): DueSummary {
  const summary: DueSummary = { overdueCount: 0, overdueTotal: 0, todayCount: 0, todayTotal: 0 };
  for (const row of rows) {
    const open = Number(row.amount) - Number(row.paid_amount);
    if (open <= 0) continue;
    if (row.due_date < today) {
      summary.overdueCount += 1;
      summary.overdueTotal = round(summary.overdueTotal + open);
    } else if (row.due_date === today) {
      summary.todayCount += 1;
      summary.todayTotal = round(summary.todayTotal + open);
    }
  }
  return summary;
}

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

interface AlertInput {
  payables: DueSummary | null;
  receivables: DueSummary | null;
  staleSessions: number;
  formatCurrency: (value: number) => string;
}

/** Monta os avisos em linguagem simples, do mais urgente para o menos urgente. */
export function buildDashboardAlerts({ payables, receivables, staleSessions, formatCurrency }: AlertInput): DashboardAlert[] {
  const alerts: DashboardAlert[] = [];
  const payLink = { link: "/finance?tab=payable", linkLabel: "Ver contas a pagar" };
  const receiveLink = { link: "/finance?tab=receivable", linkLabel: "Ver contas a receber" };

  if (payables?.overdueCount) {
    alerts.push({ id: "pay-overdue", tone: "danger", title: "Contas a pagar atrasadas",
      text: `${plural(payables.overdueCount, "conta venceu", "contas venceram")} e não foram pagas: ${formatCurrency(payables.overdueTotal)}.`, ...payLink });
  }
  if (payables?.todayCount) {
    alerts.push({ id: "pay-today", tone: "warning", title: "Contas para pagar hoje",
      text: `${plural(payables.todayCount, "conta vence", "contas vencem")} hoje: ${formatCurrency(payables.todayTotal)}.`, ...payLink });
  }
  if (receivables?.overdueCount) {
    alerts.push({ id: "receive-overdue", tone: "warning", title: "Clientes com pagamento atrasado",
      text: `${plural(receivables.overdueCount, "cobrança venceu", "cobranças venceram")} sem pagamento: ${formatCurrency(receivables.overdueTotal)}. Vale lembrar o cliente.`,
      link: "/finance/debtors", linkLabel: "Ver quem está devendo" });
  }
  if (receivables?.todayCount) {
    alerts.push({ id: "receive-today", tone: "info", title: "Para receber hoje",
      text: `${plural(receivables.todayCount, "cobrança vence", "cobranças vencem")} hoje: ${formatCurrency(receivables.todayTotal)}.`, ...receiveLink });
  }
  if (staleSessions > 0) {
    alerts.push({ id: "stale-session", tone: "warning", title: "Caixa aberto de outro dia",
      text: `${plural(staleSessions, "caixa ficou aberto", "caixas ficaram abertos")} desde um dia anterior. Feche e confira o dinheiro da gaveta.`,
      link: "/pos", linkLabel: "Ir para o PDV" });
  }
  return alerts;
}

/**
 * Cálculos financeiros dos relatórios: funções puras, sem banco e sem React.
 */
import type {
  ReportInstallmentRow,
  ReportMovementRow,
  ReportPayableRow,
  ReportReceivableRow,
} from "@/features/reports/repositories/report-finance.repository";
import type { ReportOrderRow } from "@/features/reports/repositories/report-orders.repository";
import type { CashFlowReportPoint, RevenueReportPoint } from "@/features/reports/reports.types";

export interface OrderPaymentTotals {
  received: number;
  receivable: number;
}

export function toNumber(value: number | string | null | undefined): number {
  return Number(value ?? 0);
}

export function sumBy<T>(items: T[], getValue: (item: T) => number): number {
  return items.reduce((total, item) => total + getValue(item), 0);
}

/** Ids distintos, ignorando vazios. */
export function uniqueIds(ids: (string | null)[]): string[] {
  return Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
}

export function sortByRevenueDesc<T extends { revenue: number }>(items: Iterable<T>): T[] {
  return Array.from(items).sort((a, b) => b.revenue - a.revenue);
}

function groupInstallments(installments: ReportInstallmentRow[]) {
  const byReceivable = new Map<string, ReportInstallmentRow[]>();
  for (const installment of installments) {
    const current = byReceivable.get(installment.receivable_id) ?? [];
    current.push(installment);
    byReceivable.set(installment.receivable_id, current);
  }
  return byReceivable;
}

/**
 * Quanto de cada pedido já foi recebido e quanto falta receber, somando as contas a
 * receber ativas do pedido. Sem parcelas, vale o valor total da conta.
 */
export function buildPaymentTotals(
  receivables: ReportReceivableRow[],
  installments: ReportInstallmentRow[],
): Map<string, OrderPaymentTotals> {
  const byReceivable = groupInstallments(installments);
  const totals = new Map<string, OrderPaymentTotals>();

  for (const receivable of receivables) {
    if (!receivable.order_id) continue;
    if (receivable.status === "cancelled" || receivable.status === "refunded") continue;

    const rows = byReceivable.get(receivable.id) ?? [];
    const received = sumBy(rows, (row) => toNumber(row.paid_amount));
    const total = rows.length > 0 ? sumBy(rows, (row) => toNumber(row.amount)) : toNumber(receivable.total_amount);

    const current = totals.get(receivable.order_id) ?? { received: 0, receivable: 0 };
    current.received += received;
    current.receivable += Math.max(total - received, 0);
    totals.set(receivable.order_id, current);
  }

  return totals;
}

/** Parcelas que vencem no período: total, o que já foi pago e o que falta (canceladas ficam de fora). */
export function summarizePayables(installments: ReportPayableRow[]) {
  const valid = installments.filter((item) => item.status !== "cancelled");
  const paid = (item: ReportPayableRow) => toNumber(item.paid_amount);

  return {
    expenses: sumBy(valid, (item) => toNumber(item.amount)),
    paidExpenses: sumBy(valid, paid),
    payable: sumBy(valid, (item) => Math.max(toNumber(item.amount) - paid(item), 0)),
  };
}

/**
 * Pedido pago sem conta a receber (vendas antigas trazidas do Bling, por exemplo) conta como
 * recebido por inteiro; os que têm conta a receber seguem o que ela diz.
 */
export function fillPaidOrders(
  totals: Map<string, OrderPaymentTotals>,
  orders: ReportOrderRow[],
): Map<string, OrderPaymentTotals> {
  const filled = new Map(totals);
  for (const order of orders) {
    if (order.payment_status === "paid" && !filled.has(order.id)) {
      filled.set(order.id, { received: toNumber(order.total), receivable: 0 });
    }
  }
  return filled;
}

export function groupRevenueByDay(
  orders: ReportOrderRow[],
  paymentTotals: Map<string, OrderPaymentTotals>,
): RevenueReportPoint[] {
  const grouped = new Map<string, RevenueReportPoint>();

  for (const order of orders) {
    const date = order.created_at.slice(0, 10);
    const current = grouped.get(date) ?? { date, revenue: 0, received: 0, orders: 0 };
    current.revenue += toNumber(order.total);
    current.received += paymentTotals.get(order.id)?.received ?? 0;
    current.orders += 1;
    grouped.set(date, current);
  }

  return Array.from(grouped.values()).sort((a, b) => a.date.localeCompare(b.date));
}

/** Entradas e saídas por dia, com saldo acumulado. */
export function buildCashFlowSeries(movements: ReportMovementRow[]): CashFlowReportPoint[] {
  const grouped = new Map<string, CashFlowReportPoint>();

  for (const movement of movements) {
    const date = movement.movement_date;
    const current = grouped.get(date) ?? { date, income: 0, expense: 0, balance: 0 };
    const amount = toNumber(movement.amount);
    if (movement.type === "income") current.income += amount;
    else current.expense += amount;
    grouped.set(date, current);
  }

  let balance = 0;
  return Array.from(grouped.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((item) => {
      balance += item.income - item.expense;
      return { ...item, balance };
    });
}

/** Devoluções do período: valor total, quanto voltou em dinheiro e as quantidades por produto. */
export function summarizeReturns(rows: { amount: number | string; refund_method: string; order_return_items: { product_id: string | null; quantity: number }[] }[]) {
  const quantities = new Map<string, number>();
  for (const item of rows.flatMap((row) => row.order_return_items)) {
    if (item.product_id) quantities.set(item.product_id, (quantities.get(item.product_id) ?? 0) + item.quantity);
  }
  return {
    returns: sumBy(rows, (row) => toNumber(row.amount)),
    // Troca e crédito do cliente não tiram dinheiro do caixa.
    refunded: sumBy(rows.filter((row) => row.refund_method !== "none" && row.refund_method !== "credit"), (row) => toNumber(row.amount)),
    quantities,
  };
}

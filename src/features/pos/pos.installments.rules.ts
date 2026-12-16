import type { PosPaymentMethod } from "@/features/pos/pos.types";

/** Parcela como a pessoa preenche: valor em branco = divide o que falta. */
export interface InstallmentRow {
  id: number;
  /** AAAA-MM-DD. */
  dueDate: string;
  amount: number | null;
  /** null = ainda não escolheu a forma de pagamento. */
  method: PosPaymentMethod | null;
}

/** Parcela com o valor já calculado (a forma pode ainda estar em branco). */
export interface DraftInstallment {
  method: PosPaymentMethod | null;
  amount: number;
  dueDate: string;
}

/** Parcela pronta para gravar. */
export interface SaleInstallment extends DraftInstallment {
  method: PosPaymentMethod;
}

/** A parcela já tem a forma de pagamento escolhida. */
export const hasMethod = (item: DraftInstallment): item is SaleInstallment => item.method !== null;

const round = (value: number) => Math.round(value * 100) / 100;
const DAY = 86_400_000;
const toUtc = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));

/** Quantos dias de hoje até a data (0 = hoje). */
export function daysUntil(today: string, date: string): number {
  return Math.round((toUtc(date) - toUtc(today)) / DAY);
}

/** Data (AAAA-MM-DD) daqui a N dias. */
export function dateAfter(today: string, days: number): string {
  return new Date(toUtc(today) + days * DAY).toISOString().slice(0, 10);
}

/** Valores finais: o que foi digitado fica; o que falta é dividido entre as parcelas em branco (a última leva os centavos). */
export function resolveInstallments(total: number, rows: InstallmentRow[]): DraftInstallment[] {
  const typed = round(rows.reduce((sum, row) => sum + (row.amount && row.amount > 0 ? row.amount : 0), 0));
  const blanks = rows.filter((row) => row.amount === null).length;
  const left = Math.max(round(total - typed), 0);
  const share = blanks > 0 ? Math.floor((left / blanks) * 100) / 100 : 0;
  let blankIndex = 0;
  return rows.map((row) => {
    let amount = row.amount ?? 0;
    if (row.amount === null) {
      blankIndex += 1;
      amount = blankIndex === blanks ? round(left - share * (blanks - 1)) : share;
    }
    return { method: row.method, amount: round(amount), dueDate: row.dueDate };
  });
}

/** Parte da venda paga em dinheiro (o troco sai do que o cliente deu acima disso). */
export function cashPortion(installments: DraftInstallment[]): number {
  return round(installments.filter((item) => item.method === "cash").reduce((sum, item) => sum + item.amount, 0));
}

/** Troco: o que o cliente deu em dinheiro menos a parte em dinheiro; nunca negativo. */
export function calculateCashChange(received: number | null, cash: number): number {
  return received === null ? 0 : Math.max(round(received - cash), 0);
}

/** Nova parcela: mesma forma da última, 30 dias depois dela, valor em branco (divide o que falta). */
export function nextInstallment(rows: InstallmentRow[], today: string, id: number): InstallmentRow {
  const last = rows[rows.length - 1];
  const method = last?.method === "cash" ? "on_account" : (last?.method ?? null);
  return { id, method, dueDate: dateAfter(last?.dueDate ?? today, last ? 30 : 0), amount: null };
}

/** Trocar a forma da parcela: dinheiro é hoje; fiado que estava para hoje vai para daqui a 30 dias. */
export function withMethod(row: InstallmentRow, method: PosPaymentMethod, today: string): InstallmentRow {
  if (method === "cash") return { ...row, method, dueDate: today };
  if (method === "on_account" && row.dueDate <= today) return { ...row, method, dueDate: dateAfter(today, 30) };
  return { ...row, method };
}

export interface InstallmentsCheck {
  total: number;
  installments: DraftInstallment[];
  today: string;
  hasCustomer: boolean;
  /** Dinheiro que o cliente deu; null = valor exato. */
  receivedCash: number | null;
}

/** Motivo para não finalizar com essas parcelas, ou null. */
export function getInstallmentsError(check: InstallmentsCheck): string | null {
  const { installments, today } = check;
  for (const [index, item] of installments.entries()) {
    const label = installments.length > 1 ? `A parcela ${index + 1}` : "O pagamento";
    if (!item.method) return `${label} está sem forma de pagamento. Escolha como o cliente vai pagar.`;
    if (item.amount <= 0) return `${label} está sem valor. Tire a parcela ou coloque o valor.`;
    if (item.dueDate < today) return `${label} está com uma data que já passou.`;
    if (item.method === "cash" && item.dueDate !== today) return "Dinheiro é recebido na hora: a data tem que ser hoje.";
    if ((item.method === "on_account" || item.method === "customer_credit") && !check.hasCustomer) {
      return item.method === "on_account" ? "Para vender fiado, escolha o cliente na aba Cliente." : "Para usar o saldo do cliente, escolha o cliente na aba Cliente.";
    }
  }
  const sum = round(installments.reduce((total, item) => total + item.amount, 0));
  if (Math.abs(sum - check.total) > 0.009) {
    return `A soma das parcelas (${sum.toFixed(2).replace(".", ",")}) é diferente do total da venda (${check.total.toFixed(2).replace(".", ",")}).`;
  }
  if (check.receivedCash !== null && check.receivedCash < cashPortion(installments)) {
    return "O dinheiro recebido é menor que a parte paga em dinheiro.";
  }
  return null;
}

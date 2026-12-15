import { POS_SEARCH_LIMIT } from "@/features/pos/pos.constants";

import type { PosPayment, PosPaymentMethod, PosProduct, PosSession, PosSessionMovement, PosSessionSale, PosSessionSummary } from "@/features/pos/pos.types";

const round = (value: number) => Math.round(value * 100) / 100;

function normalize(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

/**
 * Busca do caixa: código de barras ou SKU exatos vêm primeiro; depois nome
 * ou SKU que contenham o texto. Sem acento e sem diferença de maiúsculas.
 */
export function searchPosProducts(products: PosProduct[], term: string): PosProduct[] {
  const query = normalize(term);

  if (!query) return [];

  const exact = products.filter(
    (product) => normalize(product.sku) === query || (product.barcode !== null && product.barcode === query),
  );
  const partial = products.filter(
    (product) =>
      !exact.includes(product) &&
      (normalize(product.name).includes(query) || normalize(product.sku).includes(query)),
  );

  return [...exact, ...partial].slice(0, POS_SEARCH_LIMIT);
}

/** "3*7891000315507" (ou "3x...") = 3 unidades do produto. Sem multiplicador, 1. */
export function parseScanTerm(raw: string): { quantity: number; term: string } {
  const match = /^\s*(\d{1,4})\s*[*xX]\s*(.+)$/.exec(raw);
  if (!match) return { quantity: 1, term: raw };
  const quantity = Number(match[1]);
  return quantity > 0 ? { quantity, term: match[2] } : { quantity: 1, term: match[2] };
}

/** Desconto em reais a partir do valor digitado (em R$ ou em %). Nunca passa do subtotal. */
export function resolveDiscount(subtotal: number, value: number, mode: "value" | "percent"): number {
  if (!(value > 0)) return 0;
  const discount = mode === "percent" ? (subtotal * Math.min(value, 100)) / 100 : value;
  return round(Math.min(discount, subtotal));
}

/** Troco do pagamento em dinheiro; nunca negativo. */
export function calculateChange(total: number, received: number): number {
  return Math.max(round(received - total), 0);
}

export interface PaymentSettlement {
  /** Valores que ficam na venda (o dinheiro já sem o troco). */
  payments: PosPayment[];
  /** Quanto ainda falta pagar. */
  remaining: number;
  change: number;
}

/**
 * Junta as formas de pagamento digitadas. Só o dinheiro pode passar do que falta
 * (a diferença vira troco); cartão e Pix acima do total são erro.
 */
export function settlePayments(total: number, entries: PosPayment[]): PaymentSettlement {
  const valid = entries.filter((entry) => entry.amount > 0);
  const nonCash = round(valid.filter((entry) => entry.method !== "cash").reduce((sum, entry) => sum + entry.amount, 0));
  const cash = round(valid.filter((entry) => entry.method === "cash").reduce((sum, entry) => sum + entry.amount, 0));
  const cashDue = Math.max(round(total - nonCash), 0);
  const cashKept = Math.min(cash, cashDue);
  const change = round(cash - cashKept);

  const payments: PosPayment[] = valid.filter((entry) => entry.method !== "cash").map((entry) => ({ ...entry, amount: round(entry.amount) }));
  if (cashKept > 0) payments.push({ method: "cash", amount: round(cashKept) });

  return { payments, change, remaining: Math.max(round(total - nonCash - cashKept), 0) };
}

export interface PosCheckoutCheck {
  itemsCount: number;
  subtotal: number;
  discount: number;
  /** Frete (venda com entrega); sem frete, 0. */
  shipping?: number;
  total: number;
  entries: PosPayment[];
  hasSession: boolean;
  hasCustomer: boolean;
}

/** Motivo para não finalizar a venda, ou `null` se está tudo certo. */
export function getCheckoutError(check: PosCheckoutCheck): string | null {
  if (!check.hasSession) return "Abra o caixa antes de vender.";
  if (check.itemsCount === 0) return "Adicione pelo menos um produto.";
  if (check.discount < 0) return "O desconto não pode ser negativo.";
  if (check.discount > check.subtotal) return "O desconto não pode ser maior que o subtotal.";
  if ((check.shipping ?? 0) < 0) return "O frete não pode ser negativo.";

  if (!check.hasCustomer && check.entries.some((entry) => entry.method === "on_account")) {
    return "Para vender fiado, escolha o cliente (quem vai pagar depois).";
  }
  if (!check.hasCustomer && check.entries.some((entry) => entry.method === "customer_credit")) {
    return "Para usar o saldo do cliente, escolha o cliente.";
  }

  const nonCash = round(check.entries.filter((entry) => entry.method !== "cash").reduce((sum, entry) => sum + Math.max(entry.amount, 0), 0));
  if (nonCash > check.total + 0.001) return "Cartão, Pix, fiado e saldo do cliente não podem passar do total. Só o dinheiro tem troco.";

  const { remaining } = settlePayments(check.total, check.entries);
  if (check.total > 0 && remaining > 0) return `Ainda falta receber ${remaining.toFixed(2).replace(".", ",")}.`;
  return null;
}

const EMPTY_METHODS: Record<PosPaymentMethod, number> = { cash: 0, pix: 0, debit_card: 0, credit_card: 0, other: 0, on_account: 0, customer_credit: 0 };

/** Resumo do caixa: vendas por forma de pagamento e o dinheiro esperado na gaveta. */
export function summarizeSession(session: Pick<PosSession, "openingAmount">, sales: PosSessionSale[], movements: PosSessionMovement[]): PosSessionSummary {
  const valid = sales.filter((sale) => sale.status !== "cancelled");
  const byMethod = { ...EMPTY_METHODS };
  for (const sale of valid) {
    for (const payment of sale.payments) byMethod[payment.method] = round(byMethod[payment.method] + payment.amount);
  }
  const supplies = round(movements.filter((item) => item.type === "supply").reduce((sum, item) => sum + item.amount, 0));
  const withdrawals = round(movements.filter((item) => item.type === "withdrawal").reduce((sum, item) => sum + item.amount, 0));

  return {
    salesCount: valid.length,
    salesTotal: round(valid.reduce((sum, sale) => sum + sale.total, 0)),
    byMethod,
    supplies,
    withdrawals,
    expectedCash: round(session.openingAmount + byMethod.cash + supplies - withdrawals),
  };
}

/** Linha de pagamento como a pessoa digitou: valor vazio (null) = "o que falta". */
export interface PaymentRow {
  method: PosPaymentMethod;
  amount: number | null;
}

/** Transforma as linhas em pagamentos: a primeira linha sem valor recebe o que falta (as outras vazias, nada). */
export function resolvePaymentRows(total: number, rows: PaymentRow[]): PosPayment[] {
  const typed = round(rows.reduce((sum, row) => sum + (row.amount && row.amount > 0 ? row.amount : 0), 0));
  const firstBlank = rows.findIndex((row) => row.amount === null);
  return rows.map((row, index) => ({
    method: row.method,
    amount: row.amount === null ? (index === firstBlank ? Math.max(round(total - typed), 0) : 0) : row.amount,
  }));
}

/** Diferença do fechamento (contado - esperado); null enquanto o caixa está aberto. */
export function getSessionDifference(session: { expectedCash: number | null; countedCash: number | null }): number | null {
  if (session.expectedCash === null || session.countedCash === null) return null;
  return Math.round((session.countedCash - session.expectedCash) * 100) / 100;
}

/** Data (AAAA-MM-DD) daqui a N dias, para o vencimento do fiado. */
export function addDaysIso(from: Date, days: number): string {
  const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A venda tem parte no fiado? */
export function hasOnAccount(entries: { method: PosPaymentMethod }[]): boolean {
  return entries.some((entry) => entry.method === "on_account");
}

import {
  mapPaymentMethod,
  onlyDigits,
  parseBlingDate,
  parseBlingNumber,
  toCents,
} from "@/features/bling-import/bling-import.csv.rules";
import { orderRef, type OpenOrderStatus } from "@/features/bling-import/bling-import.orders.rules";

import type {
  BlingRecord,
  ImportBill,
  ImportBillStatus,
  ImportFinanceSetup,
} from "@/features/bling-import/bling-import.types";

/** "007759/01" → { order: "7759", installment: "01" }. */
export function parseDocumentNumber(text: string): { order: string; installment: string } | null {
  const match = /^0*(\d+)\/(\d+)$/.exec(text.trim());
  return match ? { order: match[1], installment: match[2] } : null;
}

function toStatus(text: string): ImportBillStatus | null {
  const value = text.toLowerCase();
  if (value === "pago") return "paid";
  if (value === "parcial") return "partially_paid";
  if (value === "aberto") return "open";
  return null;
}

function describeBill(record: BlingRecord, isReceivable: boolean, person: string): string {
  const document = parseDocumentNumber(record["numero documento"] ?? "");
  if (document) return `Pedido #${document.order} do Bling (parcela ${document.installment})`;
  const history = (record["historico"] ?? "").replace(/^\[[^\]]*\]\s*/, "");
  if (history) return history;
  if (isReceivable) return `Recebimento de ${person || "cliente"}`;
  return person || "Conta a pagar";
}

function toBill(record: BlingRecord, kind: "receivable" | "payable", status: ImportBillStatus): ImportBill {
  const isReceivable = kind === "receivable";
  const person = (isReceivable ? record["cliente"] : record["fornecedor"]) ?? "";
  const document = parseDocumentNumber(record["numero documento"] ?? "");
  const amount = toCents(parseBlingNumber(record["valor documento"]));
  const paid = toCents(parseBlingNumber(isReceivable ? record["valor recebido"] : record["valor pago"]));
  const isPaid = status === "paid";

  return {
    ref: `${isReceivable ? "receber" : "pagar"}:${record["id"]}`,
    description: describeBill(record, isReceivable, person),
    personDocument: onlyDigits(record["cpf/cnpj"]),
    personName: person,
    orderRef: document ? orderRef(document.order) : "",
    category: record["categoria"] ?? "",
    account: record["conta financeira"] ?? "",
    dueDate: parseBlingDate(record["data vencimento"]),
    amount,
    paidAmount: isPaid ? paid || amount : paid,
    paidAt: isPaid ? parseBlingDate(record["data liquidacao"]) : "",
    status,
    paymentMethod: mapPaymentMethod(record["forma pagamento"] ?? ""),
    notes: !isReceivable && person ? `Fornecedor: ${person}` : "",
  };
}

/** Contas a receber: só as em aberto ou pagas em parte (as pagas já estão nas vendas). */
export function buildReceivables(records: BlingRecord[]): ImportBill[] {
  return records.flatMap((record) => {
    const status = toStatus(record["situacao"] ?? "");
    if (!record["id"] || (status !== "open" && status !== "partially_paid")) return [];
    const bill = toBill(record, "receivable", status);
    return bill.dueDate && bill.amount > 0 ? [bill] : [];
  });
}

/** Contas a pagar: abertas e pagas (as pagas entram no resultado de cada mês). Canceladas ficam de fora. */
export function buildPayables(records: BlingRecord[]): ImportBill[] {
  return records.flatMap((record) => {
    const status = toStatus(record["situacao"] ?? "");
    if (!record["id"] || !status) return [];
    const bill = toBill(record, "payable", status);
    return bill.dueDate && bill.amount > 0 ? [bill] : [];
  });
}

/** Pedidos em que todas as contas a receber foram canceladas no Bling: a venda foi cancelada. */
export function getCancelledOrders(records: BlingRecord[]): Set<string> {
  const states = new Map<string, Set<string>>();
  for (const record of records) {
    const document = parseDocumentNumber(record["numero documento"] ?? "");
    if (!document) continue;
    const current = states.get(document.order) ?? new Set<string>();
    current.add((record["situacao"] ?? "").toLowerCase());
    states.set(document.order, current);
  }
  return new Set([...states].filter(([, values]) => values.size === 1 && values.has("cancelada")).map(([order]) => order));
}

/** Pedidos com conta em aberto no Bling: o pagamento do pedido fica pendente (ou parcial). */
export function getOpenOrders(receivables: ImportBill[]): OpenOrderStatus {
  const open: OpenOrderStatus = new Map();
  for (const bill of receivables) {
    if (!bill.orderRef) continue;
    const number = bill.orderRef.replace("pedido:", "");
    open.set(number, bill.status === "partially_paid" || open.get(number) === "partially_paid" ? "partially_paid" : "pending");
  }
  return open;
}

function accountType(name: string): ImportFinanceSetup["accounts"][number]["type"] {
  const value = name.toLowerCase();
  if (value.includes("caixa")) return "cash";
  if (value.includes("banco") || value.includes("itau") || value.includes("bradesco")) return "bank";
  return "digital_account";
}

/** Caixas e bancos e categorias que as contas importadas usam. */
export function buildFinanceSetup(receivables: ImportBill[], payables: ImportBill[]): ImportFinanceSetup {
  const names = new Set([...receivables, ...payables].map((bill) => bill.account.trim()).filter(Boolean));
  const unique = (bills: ImportBill[]) => [...new Set(bills.map((bill) => bill.category).filter(Boolean))];
  const categories: ImportFinanceSetup["categories"] = [
    ...unique(receivables).map((name) => ({ name, type: "income" as const })),
    ...unique(payables).map((name) => ({ name, type: "expense" as const })),
  ];

  return { accounts: [...names].map((name) => ({ name, type: accountType(name) })), categories };
}

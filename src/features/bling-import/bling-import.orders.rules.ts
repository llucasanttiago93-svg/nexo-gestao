import {
  mapPaymentMethod,
  onlyDigits,
  parseBlingDate,
  parseBlingNumber,
  toCents,
} from "@/features/bling-import/bling-import.csv.rules";
import { PAYMENT_METHOD_LABELS } from "@/features/orders/orders.constants";

import type { BlingRecord, ImportBuyer, ImportOrder, ImportOrderItem, ImportOrderStatus } from "@/features/bling-import/bling-import.types";

/** Status de pagamento dos pedidos que ainda têm conta em aberto no Bling, pelo número do pedido. */
export type OpenOrderStatus = Map<string, "pending" | "partially_paid">;

export const orderRef = (number: string) => `pedido:${number}`;

function toItem(record: BlingRecord): ImportOrderItem {
  const quantity = Math.max(Math.round(parseBlingNumber(record["quantidade"])), 1);
  const unitPrice = toCents(Math.max(parseBlingNumber(record["valor unitario"]), 0));
  const total = toCents(Math.max(parseBlingNumber(record["valor total"]) || unitPrice * quantity, 0));
  return { name: record["produto"] || "Produto", sku: record["sku"] ?? "", quantity, unitPrice, total };
}

/** Desconto do Bling vem em R$ ("10,00") ou em % ("10%"); o Nexo guarda em R$. */
function toDiscount(text: string, subtotal: number): number {
  const value = parseBlingNumber(text);
  return toCents(Math.max(text.includes("%") ? (subtotal * value) / 100 : value, 0));
}

function buildNotes(number: string, paymentText: string, method: string, observations: string): string {
  const lines = [`Pedido nº ${number} no Bling.`];
  if (paymentText && (method === "other" || !PAYMENT_METHOD_LABELS[method])) lines.push(`Pagamento no Bling: ${paymentText}`);
  if (observations) lines.push(observations);
  return lines.join("\n");
}

/** Situação do Bling → Nexo. "Em aberto", "Em digitação" e "Nova" ainda não foram atendidos. */
export function mapBlingOrderStatus(text: string): ImportOrderStatus | null {
  const value = text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  if (!value) return null;
  if (value.startsWith("cancel")) return "cancelled";
  if (value.startsWith("em andamento")) return "processing";
  if (value.startsWith("entrega") || value.startsWith("enviad")) return "shipped";
  if (["em aberto", "em digitacao", "nova", "aberto"].includes(value)) return "pending";
  return "completed";
}

function toBuyer(record: BlingRecord): ImportBuyer {
  return {
    phone: record["celular comprador"] || record["telefone comprador"] || "",
    email: (record["e-mail comprador"] ?? "").split(/[;,\s]/)[0].toLowerCase(),
    address: record["endereco comprador"] ?? "",
    number: record["numero comprador"] ?? "",
    complement: record["complemento comprador"] ?? "",
    neighborhood: record["bairro comprador"] ?? "",
    city: record["cidade comprador"] ?? "",
    state: (record["uf comprador"] ?? "").toUpperCase().slice(0, 2),
    zipCode: onlyDigits(record["cep comprador"]).slice(0, 8),
  };
}

function toOrder(number: string, lines: BlingRecord[], openOrders: OpenOrderStatus, cancelled: Set<string>): ImportOrder {
  const first = lines[0];
  // O backup do Bling não traz a situação; se um dia vier, ela vale. Sem ela: cancelado pelas contas, senão concluído.
  const status = mapBlingOrderStatus(first["situacao"] ?? "") ?? (cancelled.has(number) ? "cancelled" : "completed");
  const items = lines.map(toItem);
  const subtotal = items.reduce((sum, item) => sum + item.total, 0);
  const paymentText = first["forma pagamento"] ?? "";
  const method = mapPaymentMethod(paymentText);

  return {
    ref: orderRef(number),
    status,
    date: parseBlingDate(first["data"]),
    customerDocument: onlyDigits(first["cpf/cnpj comprador"]),
    customerName: first["nome comprador"] ?? "",
    paymentMethod: method,
    paymentStatus: openOrders.get(number) ?? "paid",
    discount: toDiscount(first["valor desconto pedido"] ?? "", subtotal),
    shipping: toCents(Math.max(parseBlingNumber(first["valor frete pedido"]), 0)),
    total: toCents(Math.max(parseBlingNumber(first["total pedido"]), 0)),
    notes: buildNotes(number, paymentText, method, (first["observacoes"] ?? "").trim()),
    buyer: toBuyer(first),
    items,
  };
}

/** Uma venda por número de pedido (o Bling repete o pedido em cada linha de item). Sem data válida, fica de fora. */
export function buildOrders(
  records: BlingRecord[],
  openOrders: OpenOrderStatus,
  cancelled: Set<string> = new Set(),
): { orders: ImportOrder[]; skipped: number } {
  const groups = new Map<string, BlingRecord[]>();
  for (const record of records) {
    const number = record["numero pedido"];
    if (!number) continue;
    groups.set(number, [...(groups.get(number) ?? []), record]);
  }

  const orders = [...groups].map(([number, lines]) => toOrder(number, lines, openOrders, cancelled));
  const valid = orders.filter((order) => order.date && order.items.length > 0);
  return { orders: valid, skipped: orders.length - valid.length };
}

/**
 * O backup não diz quais vendas ainda estão em aberto: as concluídas a partir de `openFrom` (AAAA-MM-DD)
 * entram como "Em aberto". Sem data, nada muda.
 */
export function markRecentAsOpen(orders: ImportOrder[], openFrom: string): ImportOrder[] {
  if (!openFrom) return orders;
  return orders.map((order) =>
    order.status === "completed" && order.date >= openFrom ? { ...order, status: "pending" } : order,
  );
}

/** Nomes dos produtos vendidos (minúsculos), para saber quais excluídos ainda importam. */
export function getSoldProductNames(records: BlingRecord[]): Set<string> {
  return new Set(records.map((record) => (record["produto"] ?? "").toLowerCase()).filter(Boolean));
}

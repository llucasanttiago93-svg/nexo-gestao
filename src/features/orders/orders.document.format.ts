import { getPaymentMethodLabel } from "@/features/orders/orders.constants";
import { escapeHtml } from "@/utils/print";

import type { OrderDetails } from "@/features/orders/orders.types";

export interface DocumentCompany {
  name: string;
  document: string | null;
  phone: string | null;
  address: string | null;
}

export interface DocumentCustomer {
  name: string;
  document: string | null;
  phone: string | null;
  address: string | null;
}

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const date = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");
const line = (label: string, value: string | null) => (value ? `<div><b>${label}:</b> ${escapeHtml(value)}</div>` : "");

/** Pedido de venda em A4 para imprimir ou salvar em PDF (não é nota fiscal). */
export function buildOrderDocumentHtml(order: OrderDetails, company: DocumentCompany, customer: DocumentCustomer): string {
  const rows = order.items
    .map((item) => `<tr><td>${escapeHtml(item.sku ?? "")}</td><td>${escapeHtml(item.productName)}</td><td class="r">${item.quantity}</td><td class="r">${money(item.unitPrice)}</td><td class="r">${money(item.totalPrice)}</td></tr>`)
    .join("");
  const totals = [
    `<tr><td>Subtotal</td><td class="r">${money(order.subtotal)}</td></tr>`,
    order.discount > 0 ? `<tr><td>Desconto</td><td class="r">- ${money(order.discount)}</td></tr>` : "",
    order.shipping > 0 ? `<tr><td>Frete</td><td class="r">${money(order.shipping)}</td></tr>` : "",
    `<tr class="t"><td>Total</td><td class="r">${money(order.total)}</td></tr>`,
  ].join("");

  return `<!doctype html><html><head><meta charset="utf-8"><title>Pedido ${order.orderNumber}</title><style>
@page{size:A4;margin:14mm}body{font-family:Arial,sans-serif;font-size:11pt;color:#111}
h1{font-size:16pt;margin:0}.top{display:flex;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:8px;margin-bottom:12px}
.box{border:1px solid #ccc;border-radius:6px;padding:8px;margin-bottom:12px}table{width:100%;border-collapse:collapse}
th,td{padding:5px;border-bottom:1px solid #e5e5e5;text-align:left}.r{text-align:right}.sum{width:45%;margin-left:auto}
.t td{font-weight:bold;font-size:13pt;border-top:2px solid #111}.foot{margin-top:24px;font-size:9pt;color:#555}
</style></head><body>
<div class="top"><div><h1>${escapeHtml(company.name)}</h1>${line("CNPJ/CPF", company.document)}${line("Telefone", company.phone)}${line("Endereço", company.address)}</div>
<div class="r"><h1>Pedido nº ${order.orderNumber}</h1><div>${date(order.createdAt)}</div></div></div>
<div class="box"><b>Cliente</b>${line("Nome", customer.name)}${line("CPF/CNPJ", customer.document)}${line("Telefone", customer.phone)}${line("Endereço", customer.address)}</div>
<table><thead><tr><th>Código</th><th>Produto</th><th class="r">Qtd.</th><th class="r">Preço</th><th class="r">Total</th></tr></thead><tbody>${rows}</tbody></table>
<table class="sum">${totals}</table>
<div class="box">${line("Forma de pagamento", getPaymentMethodLabel(order.paymentMethod))}${line("Observações", order.notes)}</div>
<div class="foot">Documento sem valor fiscal.</div>
</body></html>`;
}

/** Mensagem de WhatsApp com o resumo do pedido. */
export function buildOrderMessage(order: OrderDetails, companyName: string): string {
  const items = order.items.map((item) => `• ${item.quantity}x ${item.productName}: ${money(item.totalPrice)}`);
  const discount = order.discount > 0 ? `\nDesconto: ${money(order.discount)}` : "";
  return `Olá, ${order.customerName}! Aqui é da ${companyName}. Segue o seu pedido nº ${order.orderNumber}:\n${items.join("\n")}${discount}\nTotal: ${money(order.total)}.\nObrigado pela compra!`;
}

/** Endereço numa linha: "Rua X, 10 - Centro - Cidade/UF". */
export function joinAddress(parts: { street?: string | null; number?: string | null; district?: string | null; city?: string | null; state?: string | null }): string | null {
  const street = [parts.street, parts.number].filter(Boolean).join(", ");
  const city = [parts.city, parts.state].filter(Boolean).join("/");
  const text = [street, parts.district, city].filter(Boolean).join(" - ");
  return text || null;
}

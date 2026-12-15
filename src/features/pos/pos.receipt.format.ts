import { POS_METHOD_LABELS } from "@/features/pos/pos.constants";
import { escapeHtml } from "@/utils/print";

import type { PosPayment } from "@/features/pos/pos.types";

export interface ReceiptData {
  companyName: string;
  companyDocument: string | null;
  companyPhone?: string | null;
  companyAddress?: string | null;
  orderNumber: number;
  date: Date;
  customerName: string | null;
  items: { productName: string; quantity: number; unitPrice: number; totalPrice: number }[];
  subtotal: number;
  discount: number;
  /** Frete da venda com entrega. */
  shipping?: number;
  total: number;
  payments: PosPayment[];
  change: number;
  /** Vencimento do fiado (AAAA-MM-DD). */
  dueDate?: string | null;
}

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function row(left: string, right: string, strong = false): string {
  const style = strong ? ' style="font-weight:bold;font-size:14px"' : "";
  return `<tr${style}><td>${escapeHtml(left)}</td><td class="r">${escapeHtml(right)}</td></tr>`;
}

/** Recibo da venda (não é nota fiscal), no tamanho da impressora térmica de 80 mm. */
export function buildReceiptHtml(data: ReceiptData): string {
  const items = data.items
    .map((item) => `<tr><td colspan="2">${escapeHtml(item.productName)}</td></tr>${row(`${item.quantity} x ${money(item.unitPrice)}`, money(item.totalPrice))}`)
    .join("");
  const payments = data.payments.map((payment) => row(POS_METHOD_LABELS[payment.method], money(payment.amount))).join("");

  return `<!doctype html><html><head><meta charset="utf-8"><title>Recibo #${data.orderNumber}</title>
<style>
  @page { size: 80mm auto; margin: 4mm; }
  body { font-family: monospace; font-size: 12px; width: 72mm; margin: 0; color: #000; }
  h1 { font-size: 14px; text-align: center; margin: 0 0 2px; }
  p { margin: 0; text-align: center; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 1px 0; vertical-align: top; }
  .r { text-align: right; white-space: nowrap; }
  hr { border: 0; border-top: 1px dashed #000; margin: 6px 0; }
</style></head><body>
<h1>${escapeHtml(data.companyName)}</h1>
${data.companyDocument ? `<p>${escapeHtml(data.companyDocument)}</p>` : ""}
${data.companyAddress ? `<p>${escapeHtml(data.companyAddress)}</p>` : ""}
${data.companyPhone ? `<p>Tel.: ${escapeHtml(data.companyPhone)}</p>` : ""}
<p>Venda #${data.orderNumber} · ${escapeHtml(data.date.toLocaleString("pt-BR"))}</p>
${data.customerName ? `<p>Cliente: ${escapeHtml(data.customerName)}</p>` : ""}
<hr><table>${items}</table><hr>
<table>
${row("Subtotal", money(data.subtotal))}
${data.discount > 0 ? row("Desconto", `- ${money(data.discount)}`) : ""}
${(data.shipping ?? 0) > 0 ? row("Frete", money(data.shipping ?? 0)) : ""}
${row("TOTAL", money(data.total), true)}
${payments}
${data.change > 0 ? row("Troco", money(data.change)) : ""}
${data.dueDate ? row("Fiado: pagar até", data.dueDate.split("-").reverse().join("/")) : ""}
</table><hr>
<p>Não é documento fiscal.</p>
<p>Obrigado pela preferência!</p>
</body></html>`;
}

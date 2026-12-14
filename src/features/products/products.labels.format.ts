import { barcode128Svg, canEncode128 } from "@/utils/barcode128";
import { escapeHtml } from "@/utils/print";

export type LabelLayout = "a4" | "roll";

export const LABEL_LAYOUTS: { value: LabelLayout; label: string }[] = [
  { value: "a4", label: "Folha A4 de etiquetas (3 por linha, 30 por folha)" },
  { value: "roll", label: "Rolo de etiquetas 50 × 30 mm (impressora térmica)" },
];

export interface LabelItem {
  name: string;
  price: number;
  /** Código de barras (GTIN) ou, sem ele, o código do produto. */
  code: string;
  quantity: number;
}

const PAGE_CSS: Record<LabelLayout, string> = {
  a4: `@page{size:A4;margin:12mm 7mm}.sheet{display:grid;grid-template-columns:repeat(3,63.5mm);grid-auto-rows:25.4mm;column-gap:2.5mm}
.label{height:25.4mm}`,
  roll: `@page{size:50mm 30mm;margin:0}.label{width:50mm;height:30mm;page-break-after:always}`,
};

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/** Código que vai no desenho: só usa caracteres que o leitor entende. */
export function labelCode(barcode: string | null, sku: string): string {
  if (barcode && canEncode128(barcode)) return barcode;
  return canEncode128(sku) ? sku : "";
}

function labelHtml(item: LabelItem): string {
  const bars = item.code ? `<div class="bars">${barcode128Svg(item.code)}</div><div class="code">${escapeHtml(item.code)}</div>` : "";
  return `<div class="label"><div class="name">${escapeHtml(item.name)}</div><div class="price">${money(item.price)}</div>${bars}</div>`;
}

/** Página de etiquetas pronta para imprimir (cada produto repetido pela quantidade). */
export function buildLabelsHtml(items: LabelItem[], layout: LabelLayout): string {
  const labels = items.flatMap((item) => Array.from({ length: Math.max(0, Math.trunc(item.quantity)) }, () => labelHtml(item))).join("");
  return `<!doctype html><html><head><meta charset="utf-8"><title>Etiquetas</title><style>
*{box-sizing:border-box}body{margin:0;font-family:Arial,sans-serif}${PAGE_CSS[layout]}
.label{display:flex;flex-direction:column;justify-content:center;padding:1.5mm 2.5mm;overflow:hidden}
.name{font-size:8pt;line-height:1.15;max-height:2.3em;overflow:hidden}
.price{font-size:12pt;font-weight:bold;margin:0.5mm 0}
.bars{height:8mm}.code{font-size:7pt;text-align:center;letter-spacing:0.5px}
</style></head><body><div class="sheet">${labels}</div></body></html>`;
}

/** Quantas etiquetas no total. */
export function countLabels(items: Pick<LabelItem, "quantity">[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, Math.trunc(item.quantity)), 0);
}

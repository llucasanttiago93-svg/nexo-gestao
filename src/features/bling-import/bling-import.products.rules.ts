import { onlyDigits, parseBlingNumber, toCents } from "@/features/bling-import/bling-import.csv.rules";

import type { BlingRecord, ImportProduct } from "@/features/bling-import/bling-import.types";

function cleanUnit(text: string): string {
  const unit = text.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  return unit || "UN";
}

function cleanBarcode(text: string): string {
  const code = onlyDigits(text);
  return /^(\d{8}|\d{12,14})$/.test(code) ? code : "";
}

function cleanOrigin(text: string): number {
  const origin = Number(onlyDigits(text).slice(0, 1));
  return Number.isInteger(origin) && origin >= 0 && origin <= 8 ? origin : 0;
}

/** Medida do Bling em cm; quando o produto está em "Metros", converte. */
function toCentimeters(text: string | undefined, unit: string): number {
  const value = Math.max(parseBlingNumber(text), 0);
  return Math.round(value * (unit.toLowerCase().startsWith("metro") ? 100 : 1) * 10) / 10;
}

function toProduct(record: BlingRecord, active: boolean): ImportProduct {
  const ncm = onlyDigits(record["ncm"]);
  const cest = onlyDigits(record["cest"]);
  return {
    ref: `produto:${record["id"]}`,
    name: record["descricao"],
    sku: record["codigo"] ?? "",
    price: toCents(Math.max(parseBlingNumber(record["preco"]), 0)),
    cost: toCents(Math.max(parseBlingNumber(record["preco de custo"]) || parseBlingNumber(record["preco de compra"]), 0)),
    stock: Math.max(Math.round(parseBlingNumber(record["estoque"])), 0),
    minStock: Math.max(Math.round(parseBlingNumber(record["estoque minimo"])), 0),
    unit: cleanUnit(record["unidade"] ?? ""),
    ncm: ncm.length === 8 ? ncm : "",
    cest: cest.length === 7 ? cest : "",
    barcode: cleanBarcode(record["gtin/ean"] ?? ""),
    origin: cleanOrigin(record["origem"] ?? ""),
    active,
    category: record["categoria do produto"] ?? "",
    brand: record["marca"] ?? "",
    weightKg: Math.max(parseBlingNumber(record["peso bruto (kg)"]) || parseBlingNumber(record["peso liquido (kg)"]), 0),
    widthCm: toCentimeters(record["largura do produto"], record["unidade de medida"] ?? ""),
    heightCm: toCentimeters(record["altura do produto"], record["unidade de medida"] ?? ""),
    lengthCm: toCentimeters(record["profundidade do produto"], record["unidade de medida"] ?? ""),
  };
}

/**
 * Produtos ativos e inativos entram. Excluídos no Bling só entram (como inativos)
 * se aparecem em alguma venda, para o histórico apontar para o produto.
 * Código ou código de barras repetido: o primeiro fica com ele; nos outros, o código
 * é gerado de novo e o código de barras fica vazio (o Nexo não aceita repetido).
 */
export function buildProducts(records: BlingRecord[], soldNames: Set<string>): { products: ImportProduct[]; skipped: number } {
  const usedSkus = new Set<string>();
  const usedBarcodes = new Set<string>();
  const products: ImportProduct[] = [];
  let skipped = 0;

  for (const record of records) {
    const status = (record["situacao"] ?? "").toLowerCase();
    const name = record["descricao"] ?? "";
    const isDeleted = status.startsWith("exclu");
    if (!name || !record["id"] || (isDeleted && !soldNames.has(name.toLowerCase()))) {
      skipped += 1;
      continue;
    }

    const product = toProduct(record, status === "ativo");
    if (product.sku && usedSkus.has(product.sku)) product.sku = "";
    if (product.sku) usedSkus.add(product.sku);
    if (product.barcode && usedBarcodes.has(product.barcode)) product.barcode = "";
    if (product.barcode) usedBarcodes.add(product.barcode);
    products.push(product);
  }

  return { products, skipped };
}

import { NO_SHIPPING_INFO, PRODUCT_UNIT_VALUES, type ProductUnit } from "@/features/products/products.constants";
import { parseImportNumber, type ImportColumns, type ImportField } from "@/features/products/products.import.rules";
import { isValidCest, isValidGtin, isValidNcm, onlyDigits } from "@/features/products/products.rules";
import { productSchema, type ProductFormData } from "@/features/products/products.schema";

/** Uma linha da planilha já conferida. */
export interface ImportRow {
  /** Número da linha na planilha (a 1 é o cabeçalho). */
  line: number;
  data: ProductFormData | null;
  /** Ex.: ["Cabelo", "Shampoos"]; vazio = sem categoria. */
  categoryPath: string[];
  errors: string[];
  /** Avisos que não impedem a importação (o campo fica em branco). */
  warnings: string[];
}

/** Resultado da importação. */
export interface ImportResult {
  created: number;
  updated: number;
  failed: { line: number; message: string }[];
}

const cellOf = (cells: string[], columns: ImportColumns, field: ImportField) => {
  const index = columns[field];
  return index === undefined ? "" : (cells[index] ?? "").trim();
};

/** Campo fiscal opcional: inválido vira vazio com aviso (ex.: "SEM GTIN" do Bling). */
function optionalCode(text: string, check: (digits: string) => boolean, label: string, warnings: string[]): string {
  const digits = onlyDigits(text);
  if (!digits) return "";
  if (check(digits)) return digits;
  warnings.push(`${label} "${text}" inválido: ficou em branco.`);
  return "";
}

function toUnit(text: string): ProductUnit {
  const unit = text.toUpperCase() as ProductUnit;
  return PRODUCT_UNIT_VALUES.includes(unit) ? unit : "UN";
}

function toStatus(text: string): "active" | "inactive" {
  return /^(i|inativo|inactive|nao|não)$/i.test(text) ? "inactive" : "active";
}

/** Categoria "Cabelo >> Shampoos" (Bling) ou "Cabelo › Shampoos" vira caminho de categorias. */
export function splitCategoryPath(text: string): string[] {
  return text.split(/\s*(?:>>|›|>)\s*/).map((part) => part.trim()).filter(Boolean);
}

export function buildImportRow(cells: string[], columns: ImportColumns, line: number): ImportRow {
  const get = (field: ImportField) => cellOf(cells, columns, field);
  const warnings: string[] = [];
  const stock = parseImportNumber(get("stock")) ?? 0;
  const origin = parseImportNumber(get("origin")) ?? 0;

  const candidate: ProductFormData = {
    ...NO_SHIPPING_INFO,
    name: get("name"),
    sku: get("sku"),
    categoryId: "",
    price: parseImportNumber(get("price")) ?? 0,
    costPrice: parseImportNumber(get("costPrice")) ?? 0,
    stock: Math.max(Math.round(stock), 0),
    minStock: Math.max(Math.round(parseImportNumber(get("minStock")) ?? 0), 0),
    status: toStatus(get("status")),
    barcode: optionalCode(get("barcode"), isValidGtin, "Código de barras", warnings),
    ncm: optionalCode(get("ncm"), isValidNcm, "NCM", warnings),
    cest: optionalCode(get("cest"), isValidCest, "CEST", warnings),
    unit: toUnit(get("unit")),
    origin: Number.isInteger(origin) && origin >= 0 && origin <= 8 ? origin : 0,
    icmsSt: false,
  };

  if (stock !== Math.round(stock)) warnings.push(`Estoque ${stock} arredondado para ${candidate.stock}.`);

  const result = productSchema.safeParse(candidate);
  const errors = result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.message))];

  return { line, data: result.success ? result.data : null, categoryPath: splitCategoryPath(get("category")), errors, warnings };
}

/** Linhas da planilha (sem o cabeçalho) conferidas, e códigos repetidos marcados como erro. */
export function buildImportRows(rows: string[][], columns: ImportColumns): ImportRow[] {
  const seen = new Set<string>();
  return rows.slice(1).map((cells, index) => {
    const row = buildImportRow(cells, columns, index + 2);
    const sku = row.data?.sku.toLowerCase();
    if (row.data && sku) {
      if (seen.has(sku)) return { ...row, data: null, errors: [`O código "${row.data.sku}" aparece mais de uma vez na planilha.`] };
      seen.add(sku);
    }
    return row;
  });
}

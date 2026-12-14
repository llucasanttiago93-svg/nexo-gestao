
/** Campos que a planilha pode trazer. */
export type ImportField =
  | "sku" | "name" | "price" | "costPrice" | "stock" | "minStock" | "unit"
  | "ncm" | "cest" | "barcode" | "origin" | "status" | "category";

/** Nomes de coluna aceitos (sem acento e em minúsculas). Inclui os do Bling. */
const COLUMN_ALIASES: Record<ImportField, string[]> = {
  sku: ["codigo", "sku", "codigo do produto", "cod"],
  name: ["descricao", "nome", "produto", "nome do produto"],
  price: ["preco", "preco de venda", "valor", "preco venda"],
  costPrice: ["preco de custo", "custo", "preco de compra", "preco custo"],
  stock: ["estoque", "quantidade", "estoque atual", "saldo"],
  minStock: ["estoque minimo", "minimo"],
  unit: ["unidade", "un", "unidade de medida"],
  ncm: ["ncm", "classificacao fiscal"],
  cest: ["cest"],
  barcode: ["gtin/ean", "gtin", "ean", "codigo de barras"],
  origin: ["origem"],
  status: ["situacao", "status"],
  category: ["categoria do produto", "categoria", "grupo de produtos"],
};

export type ImportColumns = Partial<Record<ImportField, number>>;

export function normalizeHeader(header: string): string {
  return header.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Descobre em qual coluna está cada campo. */
export function mapColumns(headers: string[]): ImportColumns {
  const normalized = headers.map(normalizeHeader);
  const columns: ImportColumns = {};
  for (const field of Object.keys(COLUMN_ALIASES) as ImportField[]) {
    const index = normalized.findIndex((header) => COLUMN_ALIASES[field].includes(header));
    if (index >= 0) columns[field] = index;
  }
  return columns;
}

/** O que falta para a planilha servir (nome e preço são obrigatórios). */
export function getMissingColumns(columns: ImportColumns): string[] {
  const missing: string[] = [];
  if (columns.name === undefined) missing.push("Descrição (nome do produto)");
  if (columns.price === undefined) missing.push("Preço");
  return missing;
}

/** Número escrito como "1.234,56", "12,5" ou "12.50". Vazio = null. */
export function parseImportNumber(text: string | undefined): number | null {
  const value = (text ?? "").replace(/[R$\s]/g, "");
  if (!value) return null;
  const normalized = value.includes(",") ? value.replace(/\./g, "").replace(",", ".") : value;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

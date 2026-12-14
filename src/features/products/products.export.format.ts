import type { Product } from "@/features/products/products.types";
import type { CsvCell } from "@/utils/csv";

/** Mesmas colunas que a importação entende: a planilha exportada pode voltar editada. */
export const PRODUCT_SHEET_HEADER = [
  "Código", "Descrição", "Unidade", "Preço", "Preço de custo", "Estoque", "Estoque minimo",
  "GTIN/EAN", "NCM", "CEST", "Origem", "Situação", "Categoria do produto",
];

export function productToSheetRow(product: Product): CsvCell[] {
  return [
    product.sku, product.name, product.unit, product.price, product.costPrice, product.stock, product.minStock,
    product.barcode ?? "", product.ncm ?? "", product.cest ?? "", product.origin,
    product.status === "active" ? "Ativo" : "Inativo", product.category,
  ];
}

/** Planilha modelo: cabeçalho e um exemplo preenchido. */
export const PRODUCT_SHEET_EXAMPLE: CsvCell[][] = [
  PRODUCT_SHEET_HEADER,
  ["CAM-001", "Camiseta básica branca M", "UN", 49.9, 22, 10, 2, "", "61091000", "", 0, "Ativo", "Roupas >> Camisetas"],
];

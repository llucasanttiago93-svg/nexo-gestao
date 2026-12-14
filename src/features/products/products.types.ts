export interface Product {
  id: string;
  name: string;
  sku: string;
  categoryId: string | null;
  /** Nome da categoria ("" = sem categoria). */
  category: string;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
  status: "active" | "inactive";
  createdAt: string;
  /** Preenchido quando o produto é uma variação de outro. */
  parentId: string | null;
  /** Atributos da variação, ex.: { Cor: "Azul", Tamanho: "M" }. */
  variationAttributes: VariationAttributes | null;
  /** Produto principal que agrupa variações (estoque = soma delas). */
  hasVariations: boolean;
  /** Código de barras (GTIN/EAN), só números. */
  barcode: string | null;
  /** Classificação fiscal (8 números), usada na nota fiscal. */
  ncm: string | null;
  /** Código da substituição tributária (7 números). */
  cest: string | null;
  /** Unidade de venda (UN, KG...). */
  unit: string;
  /** Origem da mercadoria (0 = nacional ... 8). */
  origin: number;
  /** Kit: produto feito de outros; o estoque é calculado pelos itens. */
  isKit: boolean;
  /** Marca ("" = sem marca). */
  brand: string;
  /** Peso com embalagem, em kg (0 = não informado). Usado no frete. */
  weightKg: number;
  /** Medidas da embalagem, em cm (0 = não informado). */
  widthCm: number;
  heightCm: number;
  lengthCm: number;
  /** Substituição tributária: o ICMS já foi pago antes (pelo fornecedor/fabricante). */
  icmsSt: boolean;
}

export type VariationAttributes = Record<string, string>;
export type ProductStatusFilter = "active" | "inactive" | "all";

export type ProductStockFilter = "all" | "low" | "out";

export interface GetProductsParams {
  search?: string;
  /** Id da categoria (inclui as subcategorias) ou "none" para os sem categoria. */
  categoryId?: string;
  status?: ProductStatusFilter;
  /** "out" = zerado; "low" = no estoque mínimo ou abaixo (zerado entra). */
  stock?: ProductStockFilter;
  /** Lista também as variações (por padrão, só os produtos principais). */
  includeVariations?: boolean;
  page?: number;
  pageSize?: number;
}

export interface ProductsResult {
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

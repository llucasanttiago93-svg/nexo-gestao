import { toOptionalDigits } from "@/features/products/products.rules";

import type { ProductFormData } from "@/features/products/products.schema";
import type { Product } from "@/features/products/products.types";

/** Colunas lidas de `products`, incluindo o nome da categoria. */
export const PRODUCT_SELECT = `
  id,
  name,
  sku,
  category_id,
  price,
  cost_price,
  stock,
  min_stock,
  status,
  created_at,
  parent_id,
  variation_attributes,
  has_variations,
  barcode,
  ncm,
  cest,
  unit,
  origin,
  icms_st,
  is_kit,
  brand,
  weight_kg,
  width_cm,
  height_cm,
  length_cm,
  categories (
    name
  )
`;

type CategoryRelation = { name: string } | { name: string }[] | null;

export interface ProductRow {
  id: string;
  name: string;
  sku: string;
  category_id: string | null;
  price: number;
  cost_price: number;
  stock: number;
  min_stock: number;
  status: "active" | "inactive";
  created_at: string;
  parent_id: string | null;
  variation_attributes: Record<string, string> | null;
  has_variations: boolean;
  barcode: string | null;
  ncm: string | null;
  cest: string | null;
  unit: string;
  origin: number;
  icms_st: boolean | null;
  is_kit: boolean | null;
  brand: string | null;
  weight_kg: number | null;
  width_cm: number | null;
  height_cm: number | null;
  length_cm: number | null;
  categories: CategoryRelation;
}

export interface ProductWritePayload {
  name: string;
  sku: string;
  category_id: string | null;
  price: number;
  cost_price: number;
  stock: number;
  min_stock: number;
  status: "active" | "inactive";
  barcode: string | null;
  ncm: string | null;
  cest: string | null;
  unit: string;
  origin: number;
  icms_st: boolean;
  brand: string | null;
  weight_kg: number;
  width_cm: number;
  height_cm: number;
  length_cm: number;
}

function getCategoryName(categories: CategoryRelation): string {
  if (!categories) {
    return "";
  }

  if (Array.isArray(categories)) {
    return categories[0]?.name ?? "";
  }

  return categories.name;
}

export function mapProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    sku: row.sku,
    categoryId: row.category_id,
    category: getCategoryName(row.categories),
    price: Number(row.price),
    costPrice: Number(row.cost_price),
    stock: row.stock,
    minStock: row.min_stock,
    status: row.status,
    createdAt: row.created_at,
    parentId: row.parent_id,
    variationAttributes: row.variation_attributes,
    hasVariations: row.has_variations,
    barcode: row.barcode,
    ncm: row.ncm,
    cest: row.cest,
    unit: row.unit,
    origin: row.origin,
    icmsSt: row.icms_st ?? false,
    isKit: row.is_kit ?? false,
    brand: row.brand ?? "",
    weightKg: Number(row.weight_kg ?? 0),
    widthCm: Number(row.width_cm ?? 0),
    heightCm: Number(row.height_cm ?? 0),
    lengthCm: Number(row.length_cm ?? 0),
  };
}

export function toProductPayload(
  product: ProductFormData,
): ProductWritePayload {
  return { ...toProductUpdatePayload(product), stock: product.stock };
}

/** Dados da edição: tudo menos o estoque, que só muda por movimentação. */
export function toProductUpdatePayload(
  product: ProductFormData,
): Omit<ProductWritePayload, "stock"> {
  return {
    name: product.name.trim(),
    sku: product.sku.trim(),
    category_id: product.categoryId || null,
    price: product.price,
    cost_price: product.costPrice,
    min_stock: product.minStock,
    status: product.status,
    barcode: toOptionalDigits(product.barcode),
    ncm: toOptionalDigits(product.ncm),
    cest: toOptionalDigits(product.cest),
    unit: product.unit,
    origin: product.origin,
    icms_st: product.icmsSt,
    brand: product.brand.trim() || null,
    weight_kg: product.weightKg,
    width_cm: product.widthCm,
    height_cm: product.heightCm,
    length_cm: product.lengthCm,
  };
}

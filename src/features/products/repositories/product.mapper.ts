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
  categories (
    name
  )
`;

type CategoryRelation = { name: string } | { name: string }[] | null;

export interface ProductRow {
  id: string;
  name: string;
  sku: string;
  category_id: string;
  price: number;
  cost_price: number;
  stock: number;
  min_stock: number;
  status: "active" | "inactive";
  created_at: string;
  categories: CategoryRelation;
}

export interface ProductWritePayload {
  name: string;
  sku: string;
  category_id: string;
  price: number;
  cost_price: number;
  stock: number;
  min_stock: number;
  status: "active" | "inactive";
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
  };
}

export function toProductPayload(
  product: ProductFormData,
): ProductWritePayload {
  return {
    name: product.name.trim(),
    sku: product.sku.trim(),
    category_id: product.categoryId,
    price: product.price,
    cost_price: product.costPrice,
    stock: product.stock,
    min_stock: product.minStock,
    status: product.status,
  };
}

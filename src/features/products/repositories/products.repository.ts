import {
  throwIfError,
  UNIQUE_VIOLATION,
} from "@/lib/database-error";
import { buildContainsFilter } from "@/lib/search-filter";
import { supabase } from "@/lib/supabase";

import {
  mapProduct,
  PRODUCT_SELECT,
  type ProductRow,
  type ProductWritePayload,
} from "@/features/products/repositories/product.mapper";

import type {
  GetProductsParams,
  Product,
} from "@/features/products/products.types";
import type { PageWindow } from "@/utils/pagination";

type ProductFilters = Pick<GetProductsParams, "search" | "status" | "stock" | "includeVariations"> & {
  /** Lista de categorias aceitas; null = só os sem categoria; vazio/ausente = todas. */
  categoryIds?: string[] | null;
};

interface ProductOwner {
  userId: string;
  organizationId: string;
}

function toProduct(data: unknown): Product {
  return mapProduct(data as ProductRow);
}

/** O estoque de um produto com variações fica nas variações: o filtro olha cada variação. */
function applyStockFilter<Q extends { eq: (column: string, value: unknown) => Q; lte: (column: string, value: unknown) => Q }>(query: Q, low: boolean): Q {
  const withoutParents = query.eq("has_variations", false);
  return low ? withoutParents.eq("is_low_stock", true) : withoutParents.lte("stock", 0);
}

export async function findProductsPage(
  organizationId: string,
  window: PageWindow,
  filters: ProductFilters,
): Promise<{ products: Product[]; total: number }> {
  let query = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .eq("organization_id", organizationId);

  const search = filters.search?.trim();

  const byStock = filters.stock && filters.stock !== "all";

  if (search) {
    query = query.or(buildContainsFilter(["name", "sku", "barcode"], search));
  } else if (!filters.includeVariations && !byStock) {
    // Sem busca, a lista mostra só os produtos principais; as variações ficam dentro deles.
    query = query.is("parent_id", null);
  }

  if (filters.categoryIds === null) {
    query = query.is("category_id", null);
  } else if (filters.categoryIds?.length) {
    query = query.in("category_id", filters.categoryIds);
  }

  if (filters.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (byStock) query = applyStockFilter(query, filters.stock === "low");

  const { data, error, count } = await query
    .order("created_at", { ascending: false })
    .range(window.from, window.to);

  throwIfError(error, "Não foi possível carregar os produtos");

  return {
    products: (data ?? []).map(toProduct),
    total: count ?? 0,
  };
}

export async function findProductById(
  organizationId: string,
  productId: string,
): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", productId)
    .eq("organization_id", organizationId)
    .single();

  throwIfError(error, "Não foi possível carregar o produto");

  return toProduct(data);
}

/** Código repetido na empresa: diz qual dos dois (código de barras ou SKU). */
function throwIfDuplicate(error: { code?: string; message: string } | null): void {
  if (error?.code !== UNIQUE_VIOLATION) return;

  if (error.message.includes("barcode")) {
    throw new Error("Já existe outro produto com esse código de barras.");
  }

  throw new Error("Já existe outro produto com esse código interno (SKU).");
}

export async function insertProduct(
  owner: ProductOwner,
  payload: ProductWritePayload,
): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .insert({
      user_id: owner.userId,
      organization_id: owner.organizationId,
      ...payload,
    })
    .select(PRODUCT_SELECT)
    .single();

  throwIfDuplicate(error);

  throwIfError(error, "Não foi possível criar o produto");

  return toProduct(data);
}

export async function updateProductById(
  organizationId: string,
  productId: string,
  payload: Omit<ProductWritePayload, "stock">,
): Promise<Product> {
  const { data, error } = await supabase
    .from("products")
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq("id", productId)
    .eq("organization_id", organizationId)
    .select(PRODUCT_SELECT)
    .single();

  throwIfDuplicate(error);

  throwIfError(error, "Não foi possível atualizar o produto");

  return toProduct(data);
}

export async function deleteProductById(
  organizationId: string,
  productId: string,
): Promise<void> {
  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId)
    .eq("organization_id", organizationId);

  throwIfError(error, "Não foi possível excluir o produto");
}

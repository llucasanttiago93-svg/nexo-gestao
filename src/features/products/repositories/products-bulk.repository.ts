import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import { mapProduct, PRODUCT_SELECT, type ProductRow } from "@/features/products/repositories/product.mapper";

import type { Product } from "@/features/products/products.types";

const CHUNK = 200;
const PAGE = 1000;

/** Produtos que já existem com estes códigos (SKU → id). */
export async function findProductIdsBySkus(organizationId: string, skus: string[]): Promise<Map<string, string>> {
  const found = new Map<string, string>();
  for (let start = 0; start < skus.length; start += CHUNK) {
    const { data, error } = await supabase
      .from("products")
      .select("id, sku")
      .eq("organization_id", organizationId)
      .in("sku", skus.slice(start, start + CHUNK));

    throwIfError(error, "Não foi possível conferir os produtos já cadastrados");
    for (const row of (data ?? []) as { id: string; sku: string }[]) found.set(row.sku, row.id);
  }
  return found;
}

/** Todos os produtos (inclusive variações), para exportar a planilha. */
export async function findAllProducts(organizationId: string): Promise<Product[]> {
  const products: Product[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("products")
      .select(PRODUCT_SELECT)
      .eq("organization_id", organizationId)
      .order("name")
      .range(from, from + PAGE - 1);

    throwIfError(error, "Não foi possível carregar os produtos");
    const rows = (data ?? []) as unknown as ProductRow[];
    products.push(...rows.map(mapProduct));
    if (rows.length < PAGE) return products;
  }
}

/** Reajuste de preços no banco (migração 038). Devolve quantos produtos mudaram. */
export async function callAdjustPrices(percent: number, rounding: string, categoryIds: string[] | null): Promise<number> {
  const { data, error } = await supabase.rpc("adjust_product_prices", {
    p_percent: percent,
    p_rounding: rounding,
    p_category_ids: categoryIds,
  });
  throwIfError(error, "Não foi possível reajustar os preços");
  return Number(data ?? 0);
}

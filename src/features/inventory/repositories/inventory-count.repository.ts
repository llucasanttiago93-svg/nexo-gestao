import { fetchAllPages } from "@/lib/fetch-all-pages";
import { supabase } from "@/lib/supabase";

import type { CountableProduct } from "@/features/inventory/inventory.count.rules";

/** Produtos que têm estoque próprio (ativos e sem variações; a variação é contada à parte). */
export async function findCountableProducts(organizationId: string): Promise<CountableProduct[]> {
  return fetchAllPages<CountableProduct>(
    (from, to) =>
      supabase
        .from("products")
        .select("id, name, sku, barcode, stock")
        .eq("organization_id", organizationId)
        .eq("status", "active")
        .eq("has_variations", false)
        .order("name", { ascending: true })
        .range(from, to),
    "Não foi possível carregar os produtos para a contagem",
  );
}

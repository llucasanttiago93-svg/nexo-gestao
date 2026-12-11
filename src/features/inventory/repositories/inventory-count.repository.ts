import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { CountableProduct } from "@/features/inventory/inventory.count.rules";

/** Produtos que têm estoque próprio (ativos e sem variações; a variação é contada à parte). */
export async function findCountableProducts(organizationId: string): Promise<CountableProduct[]> {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, sku, barcode, stock")
    .eq("organization_id", organizationId)
    .eq("status", "active")
    .eq("has_variations", false)
    .order("name", { ascending: true })
    .limit(5000);

  throwIfError(error, "Não foi possível carregar os produtos para a contagem");
  return (data ?? []) as CountableProduct[];
}

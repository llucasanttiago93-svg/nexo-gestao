import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { KitItem } from "@/features/products/products.kit.rules";

interface KitItemRow {
  component_id: string;
  quantity: number;
  products: { name: string; stock: number } | { name: string; stock: number }[] | null;
}

export async function findKitItems(organizationId: string, kitId: string): Promise<KitItem[]> {
  const { data, error } = await supabase
    .from("product_kit_items")
    .select("component_id, quantity, products!product_kit_items_component_id_fkey(name, stock)")
    .eq("organization_id", organizationId)
    .eq("kit_id", kitId);
  throwIfError(error, "Não foi possível carregar os itens do kit");

  return ((data ?? []) as KitItemRow[]).map((row) => {
    const product = Array.isArray(row.products) ? row.products[0] : row.products;
    return { componentId: row.component_id, quantity: row.quantity, name: product?.name ?? "Produto", stock: product?.stock ?? 0 };
  });
}

export async function saveKitItems(kitId: string, items: KitItem[]): Promise<void> {
  const { error } = await supabase.rpc("save_product_kit", {
    p_kit_id: kitId,
    p_items: items.map((item) => ({ component_id: item.componentId, quantity: item.quantity })),
  });
  throwIfError(error, "Não foi possível salvar o kit");
}

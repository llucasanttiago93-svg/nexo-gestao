import { throwIfError, UNIQUE_VIOLATION } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  mapProduct,
  PRODUCT_SELECT,
  type ProductRow,
} from "@/features/products/repositories/product.mapper";

import type { Product } from "@/features/products/products.types";
import type { VariationDraft } from "@/features/products/products.variations";

interface VariationOwner {
  userId: string;
  organizationId: string;
}

export async function findVariations(organizationId: string, parentId: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("organization_id", organizationId)
    .eq("parent_id", parentId)
    .order("name", { ascending: true });

  throwIfError(error, "Não foi possível carregar as variações");

  return ((data ?? []) as ProductRow[]).map(mapProduct);
}

/** Grava as variações de uma vez; elas herdam categoria, preço e custo do produto principal. */
export async function insertVariations(
  owner: VariationOwner,
  parent: Product,
  drafts: VariationDraft[],
): Promise<void> {
  const rows = drafts.map((draft) => ({
    user_id: owner.userId,
    organization_id: owner.organizationId,
    parent_id: parent.id,
    variation_attributes: draft.attributes,
    name: draft.name,
    sku: draft.sku,
    category_id: parent.categoryId,
    price: parent.price,
    cost_price: parent.costPrice,
    stock: 0,
    min_stock: 0,
    status: "active",
    // Dados fiscais são os mesmos do produto principal; o código de barras é de cada variação.
    ncm: parent.ncm,
    cest: parent.cest,
    unit: parent.unit,
    origin: parent.origin,
    icms_st: parent.icmsSt,
  }));

  const { error } = await supabase.from("products").insert(rows);

  if (error?.code === UNIQUE_VIOLATION) {
    throw new Error("Já existe um produto com algum desses SKUs. Mude o SKU do produto principal ou das variações existentes.");
  }

  throwIfError(error, "Não foi possível criar as variações");
}

/** Campos que a variação sempre tem iguais ao produto principal (categoria e dados fiscais). */
export type VariationSharedFields = Pick<ProductRow, "category_id" | "ncm" | "cest" | "unit" | "origin" | "icms_st">;

/** Copia para as variações o que mudou no produto principal. Preço, estoque e código de barras ficam como estão. */
export async function updateVariationsSharedFields(
  organizationId: string,
  parentId: string,
  fields: VariationSharedFields,
): Promise<void> {
  const { error } = await supabase
    .from("products")
    .update({ ...fields, updated_at: new Date().toISOString() })
    .eq("organization_id", organizationId)
    .eq("parent_id", parentId);

  throwIfError(error, "Não foi possível atualizar as variações do produto");
}

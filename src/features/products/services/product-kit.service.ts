import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getKitProblem, type KitItem } from "@/features/products/products.kit.rules";
import { findKitItems, saveKitItems } from "@/features/products/repositories/product-kit.repository";

export async function getKitItems(kitId: string): Promise<KitItem[]> {
  return findKitItems(await getCurrentOrganizationId(), kitId);
}

export async function saveKit(kitId: string, items: KitItem[]): Promise<void> {
  const problem = getKitProblem(items);
  if (problem) throw new Error(problem);
  await saveKitItems(kitId, items);
}

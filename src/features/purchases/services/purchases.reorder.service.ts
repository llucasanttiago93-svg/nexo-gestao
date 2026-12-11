import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findReorderProducts,
  findSaleMovementsSince,
} from "@/features/purchases/repositories/reorder.repository";
import {
  buildReorderSuggestions,
  sumSoldByProduct,
  type ReorderSuggestion,
} from "@/features/purchases/purchases.reorder.rules";

/** Produtos que precisam de compra, com a quantidade sugerida. */
export async function getReorderSuggestions(options: {
  periodDays: number;
  coverDays: number;
}): Promise<ReorderSuggestion[]> {
  const organizationId = await getCurrentOrganizationId();
  const since = new Date(Date.now() - options.periodDays * 86_400_000).toISOString();

  const [products, movements] = await Promise.all([
    findReorderProducts(organizationId),
    findSaleMovementsSince(organizationId, since),
  ]);

  return buildReorderSuggestions(products, sumSoldByProduct(movements), options);
}

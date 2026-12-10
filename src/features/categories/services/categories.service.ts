import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { findCategoriesByType } from "@/features/categories/repositories/categories.repository";

import type { Category } from "@/features/categories/categories.types";

export async function getProductCategories(): Promise<Category[]> {
  return findCategoriesByType(await getCurrentOrganizationId(), "product");
}

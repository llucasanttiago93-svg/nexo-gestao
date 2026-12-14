import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { getDeleteBlocker, getDescendantIds, validateCategory } from "@/features/categories/categories.rules";
import {
  deleteCategory,
  findCategoriesByType,
  insertCategory,
  updateCategory,
} from "@/features/categories/repositories/categories.repository";

import type { CategoryInput } from "@/features/categories/categories.inputs";
import type { Category } from "@/features/categories/categories.types";

const PRODUCT = "product";

export async function getProductCategories(): Promise<Category[]> {
  return findCategoriesByType(await getCurrentOrganizationId(), PRODUCT);
}

/** A categoria e todas as subcategorias dela (para filtrar produtos). */
export async function getCategoryTreeIds(id: string): Promise<string[]> {
  return [...getDescendantIds(await getProductCategories(), id)];
}

/** Cria a categoria depois de conferir nome repetido. Devolve a criada (para já escolher no produto). */
export async function createProductCategory(input: CategoryInput): Promise<Category> {
  const organizationId = await getCurrentOrganizationId();
  const problem = validateCategory(input, await findCategoriesByType(organizationId, PRODUCT));
  if (problem) throw new Error(problem);

  return insertCategory(organizationId, PRODUCT, input);
}

export async function updateProductCategory(id: string, input: CategoryInput): Promise<void> {
  const organizationId = await getCurrentOrganizationId();
  const problem = validateCategory(input, await findCategoriesByType(organizationId, PRODUCT), id);
  if (problem) throw new Error(problem);

  await updateCategory(organizationId, id, input);
}

/** Exclui; os produtos dela ficam sem categoria. Não exclui se tiver subcategorias. */
export async function deleteProductCategory(id: string): Promise<void> {
  const organizationId = await getCurrentOrganizationId();
  const blocker = getDeleteBlocker(await findCategoriesByType(organizationId, PRODUCT), id);
  if (blocker) throw new Error(blocker);

  await deleteCategory(organizationId, id);
}

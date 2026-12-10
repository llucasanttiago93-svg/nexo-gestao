import { getCurrentUserId } from "@/features/auth/services/current-user.service";
import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findVariations,
  insertVariations,
} from "@/features/products/repositories/product-variations.repository";
import { findProductById } from "@/features/products/repositories/products.repository";
import {
  buildVariationDrafts,
  MAX_VARIATIONS_PER_BATCH,
  type AttributeInput,
} from "@/features/products/products.variations";

import type { Product } from "@/features/products/products.types";

export async function getVariations(parentId: string): Promise<Product[]> {
  return findVariations(await getCurrentOrganizationId(), parentId);
}

/**
 * Regras: só produto principal tem variações; na primeira vez o estoque precisa
 * estar zerado (depois ele passa a ser a soma das variações); sem repetir combinações.
 */
export async function createVariations(parentId: string, inputs: AttributeInput[]): Promise<number> {
  const organizationId = await getCurrentOrganizationId();
  const parent = await findProductById(organizationId, parentId);

  if (parent.parentId) {
    throw new Error("Uma variação não pode ter variações.");
  }

  if (!parent.hasVariations && parent.stock > 0) {
    throw new Error(
      "Zere o estoque deste produto antes de criar variações. Depois, o estoque passa a ser a soma das variações.",
    );
  }

  const existing = await findVariations(organizationId, parentId);
  const drafts = buildVariationDrafts(parent, inputs, existing);

  if (drafts.length === 0) {
    throw new Error("Nenhuma variação nova: preencha o nome e os valores de pelo menos um atributo.");
  }

  if (drafts.length > MAX_VARIATIONS_PER_BATCH) {
    throw new Error(`Crie no máximo ${MAX_VARIATIONS_PER_BATCH} variações de cada vez.`);
  }

  await insertVariations({ userId: await getCurrentUserId(), organizationId }, parent, drafts);

  return drafts.length;
}

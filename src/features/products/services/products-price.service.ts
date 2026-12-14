import { getCategoryTreeIds } from "@/features/categories/services/categories.service";
import { getPriceAdjustError, type PriceRounding } from "@/features/products/products.rules";
import { callAdjustPrices } from "@/features/products/repositories/products-bulk.repository";

export interface PriceAdjustInput {
  percent: number;
  rounding: PriceRounding;
  /** Vazio = todos os produtos. */
  categoryId: string;
}

/** Reajusta o preço de venda de todos os produtos ou de uma categoria (com as subcategorias). */
export async function adjustProductPrices(input: PriceAdjustInput): Promise<number> {
  const problem = getPriceAdjustError(input.percent);
  if (problem) throw new Error(problem);
  const categoryIds = input.categoryId ? await getCategoryTreeIds(input.categoryId) : null;
  return callAdjustPrices(input.percent, input.rounding, categoryIds);
}

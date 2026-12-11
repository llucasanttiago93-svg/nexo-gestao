import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import { findCountableProducts } from "@/features/inventory/repositories/inventory-count.repository";
import { callAdjustProductStock } from "@/features/inventory/repositories/stock-movements.repository";

import type { CountableProduct, CountDifference } from "@/features/inventory/inventory.count.rules";

export async function getCountableProducts(): Promise<CountableProduct[]> {
  return findCountableProducts(await getCurrentOrganizationId());
}

export interface CountResult {
  applied: number;
  failed: string[];
}

/** Acerta o estoque de cada produto com diferença. Cada acerto fica no histórico do produto. */
export async function applyStockCount(differences: CountDifference[], note: string, onProgress?: (done: number) => void): Promise<CountResult> {
  const failed: string[] = [];
  let applied = 0;

  for (const [index, item] of differences.entries()) {
    try {
      await callAdjustProductStock(item.product.id, item.counted, note);
      applied += 1;
    } catch {
      failed.push(item.product.name);
    }
    onProgress?.(index + 1);
  }

  return { applied, failed };
}

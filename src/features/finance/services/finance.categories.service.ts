import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  callCreateDefaultCategories,
  findActiveFinanceCategories,
} from "@/features/finance/repositories/categories.repository";

import type { FinanceCategory } from "@/features/finance/finance.types";

export async function getFinanceCategories(): Promise<FinanceCategory[]> {
  return findActiveFinanceCategories(await getTenantScope());
}

export function createDefaultFinanceCategories(): Promise<number> {
  return callCreateDefaultCategories();
}

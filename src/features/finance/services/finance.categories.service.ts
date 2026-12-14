import { getTenantScope } from "@/features/organization/services/organization.service";
import { validateFinanceCategory } from "@/features/finance/finance.categories.rules";
import {
  callCreateDefaultCategories,
  findActiveFinanceCategories,
  insertFinanceCategory,
  updateFinanceCategory,
} from "@/features/finance/repositories/categories.repository";

import type { FinanceCategory, FinanceCategoryType } from "@/features/finance/finance.types";

export async function getFinanceCategories(): Promise<FinanceCategory[]> {
  return findActiveFinanceCategories(await getTenantScope());
}

export function createDefaultFinanceCategories(): Promise<number> {
  return callCreateDefaultCategories();
}

export async function createFinanceCategory(data: { name: string; type: FinanceCategoryType }): Promise<void> {
  const scope = await getTenantScope();
  const problem = validateFinanceCategory(data.name, data.type, await findActiveFinanceCategories(scope));
  if (problem) throw new Error(problem);
  await insertFinanceCategory(scope, { name: data.name.trim(), type: data.type });
}

export async function renameFinanceCategory(category: FinanceCategory, name: string): Promise<void> {
  const scope = await getTenantScope();
  const problem = validateFinanceCategory(name, category.type, await findActiveFinanceCategories(scope), category.id);
  if (problem) throw new Error(problem);
  await updateFinanceCategory(scope, category.id, { name: name.trim() });
}

/** Tira a categoria das listas; lançamentos antigos continuam com ela nos relatórios. */
export async function archiveFinanceCategory(id: string): Promise<void> {
  await updateFinanceCategory(await getTenantScope(), id, { is_active: false });
}

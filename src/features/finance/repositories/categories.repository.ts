import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import {
  mapFinanceCategory,
  type FinanceCategoryRow,
} from "@/features/finance/repositories/finance.mapper";

import type { FinanceCategory, FinanceCategoryType } from "@/features/finance/finance.types";
import type { TenantScope } from "@/features/organization/organization.types";

export async function findActiveFinanceCategories(
  scope: TenantScope,
): Promise<FinanceCategory[]> {
  const { data, error } = await supabase
    .from("finance_categories")
    .select("*")
    .eq("organization_id", scope.organizationId)
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) throw error;

  return ((data ?? []) as FinanceCategoryRow[]).map(mapFinanceCategory);
}

export async function callCreateDefaultCategories(): Promise<number> {
  const { data, error } = await supabase.rpc("create_default_finance_categories");

  if (error) throw error;

  return Number(data ?? 0);
}

export async function insertFinanceCategory(
  scope: TenantScope,
  data: { name: string; type: FinanceCategoryType },
): Promise<void> {
  const { error } = await supabase.from("finance_categories").insert({
    user_id: scope.userId,
    organization_id: scope.organizationId,
    name: data.name,
    type: data.type,
  });
  throwIfError(error, "Não foi possível criar a categoria");
}

export async function updateFinanceCategory(
  scope: TenantScope,
  id: string,
  changes: { name?: string; is_active?: boolean },
): Promise<void> {
  const { error } = await supabase
    .from("finance_categories")
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq("organization_id", scope.organizationId)
    .eq("id", id);
  throwIfError(error, "Não foi possível salvar a categoria");
}

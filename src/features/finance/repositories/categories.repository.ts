import { supabase } from "@/lib/supabase";

import {
  mapFinanceCategory,
  type FinanceCategoryRow,
} from "@/features/finance/repositories/finance.mapper";

import type { FinanceCategory } from "@/features/finance/finance.types";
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

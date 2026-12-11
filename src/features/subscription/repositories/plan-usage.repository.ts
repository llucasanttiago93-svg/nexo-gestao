import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

import type { PlanResource, ResourceUsage } from "@/features/subscription/subscription.types";

/** Códigos de "função não existe" (migração 021 ainda não aplicada). */
const MISSING_FUNCTION_CODES = ["42883", "PGRST202"];

class MissingUsageFunctionError extends Error {}

async function callNumber(fn: string, args: Record<string, unknown>): Promise<number | null> {
  const { data, error } = await supabase.rpc(fn, args);

  if (error && MISSING_FUNCTION_CODES.includes(error.code)) {
    throw new MissingUsageFunctionError(error.message);
  }

  throwIfError(error, "Não foi possível carregar o uso do plano");

  return data === null ? null : Number(data);
}

async function findOne(organizationId: string, resource: PlanResource): Promise<ResourceUsage> {
  const args = { p_organization_id: organizationId, p_resource: resource };
  const [used, limit] = await Promise.all([
    callNumber("organization_resource_usage", args),
    callNumber("organization_plan_limit", args),
  ]);

  return { resource, used: used ?? 0, limit };
}

/**
 * Uso e limite de cada recurso do plano. Devolve `undefined` se o banco
 * ainda não tem as funções de limite.
 */
export async function findPlanUsage(
  organizationId: string,
  resources: PlanResource[],
): Promise<ResourceUsage[] | undefined> {
  try {
    return await Promise.all(resources.map((resource) => findOne(organizationId, resource)));
  } catch (error) {
    if (error instanceof MissingUsageFunctionError) return undefined;
    throw error;
  }
}

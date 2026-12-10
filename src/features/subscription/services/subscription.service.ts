import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findPublicPlans,
  findSubscription,
} from "@/features/subscription/repositories/subscription.repository";
import { findPlanUsage } from "@/features/subscription/repositories/plan-usage.repository";
import { buildAccess } from "@/features/subscription/subscription.rules";
import { PLAN_RESOURCES } from "@/features/subscription/subscription.usage";

import type { Plan, ResourceUsage, SubscriptionAccess } from "@/features/subscription/subscription.types";

/** O que a empresa atual pode usar, conforme o plano e a situação da assinatura. */
export async function getSubscriptionAccess(): Promise<SubscriptionAccess> {
  const subscription = await findSubscription(await getCurrentOrganizationId());

  return buildAccess(subscription);
}

export async function getPlans(): Promise<Plan[]> {
  return findPublicPlans();
}

/** Uso dos limites do plano pela empresa atual (`null` se o banco ainda não controla limites). */
export async function getPlanUsage(): Promise<ResourceUsage[] | null> {
  const usage = await findPlanUsage(await getCurrentOrganizationId(), PLAN_RESOURCES);

  return usage ?? null;
}

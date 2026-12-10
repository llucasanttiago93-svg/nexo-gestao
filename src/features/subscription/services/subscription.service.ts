import { getCurrentOrganizationId } from "@/features/organization/services/organization.service";
import {
  findPublicPlans,
  findSubscription,
} from "@/features/subscription/repositories/subscription.repository";
import { buildAccess } from "@/features/subscription/subscription.rules";

import type { Plan, SubscriptionAccess } from "@/features/subscription/subscription.types";

/** O que a empresa atual pode usar, conforme o plano e a situação da assinatura. */
export async function getSubscriptionAccess(): Promise<SubscriptionAccess> {
  const subscription = await findSubscription(await getCurrentOrganizationId());

  return buildAccess(subscription);
}

export async function getPlans(): Promise<Plan[]> {
  return findPublicPlans();
}

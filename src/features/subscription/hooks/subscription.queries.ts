import { useQuery } from "@tanstack/react-query";

import { subscriptionKeys } from "@/features/subscription/hooks/subscription.keys";
import { getPlans, getPlanUsage, getSubscriptionAccess } from "@/features/subscription/services/subscription.service";

export function useSubscriptionAccessQuery(enabled = true) {
  return useQuery({
    queryKey: subscriptionKeys.access(),
    queryFn: getSubscriptionAccess,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

export function usePlansQuery() {
  return useQuery({
    queryKey: subscriptionKeys.plans(),
    queryFn: getPlans,
    staleTime: 30 * 60 * 1000,
  });
}

export function usePlanUsageQuery() {
  return useQuery({
    queryKey: subscriptionKeys.usage(),
    queryFn: getPlanUsage,
  });
}

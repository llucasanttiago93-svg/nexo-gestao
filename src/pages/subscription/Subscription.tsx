import { PageTitle } from "@/components/ui/PageTitle";
import { CurrentPlanCard } from "@/features/subscription/components/CurrentPlanCard";
import { PlanCard } from "@/features/subscription/components/PlanCard";
import { PlanUsageCard } from "@/features/subscription/components/PlanUsageCard";
import {
  usePlansQuery,
  usePlanUsageQuery,
  useSubscriptionAccessQuery,
} from "@/features/subscription/hooks/subscription.queries";

export function Subscription() {
  const accessQuery = useSubscriptionAccessQuery();
  const usageQuery = usePlanUsageQuery();
  const plansQuery = usePlansQuery();
  const currentPlan = accessQuery.data?.subscription?.planSlug;

  return (
    <div className="space-y-6">
      <PageTitle title="Assinatura" description="Seu plano atual e os planos disponíveis." />

      <div className="grid gap-4 lg:grid-cols-2">
        {accessQuery.isLoading ? (
          <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
        ) : (
          accessQuery.data && <CurrentPlanCard access={accessQuery.data} />
        )}

        {usageQuery.data && <PlanUsageCard usage={usageQuery.data} />}
      </div>

      <section>
        <h2 className="mb-4 text-base font-semibold text-slate-900">Planos</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {(plansQuery.data ?? []).map((plan) => (
            <PlanCard key={plan.slug} plan={plan} isCurrent={plan.slug === currentPlan} />
          ))}
        </div>
      </section>
    </div>
  );
}

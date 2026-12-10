import { useSubscriptionAccessQuery } from "@/features/subscription/hooks/subscription.queries";
import { canAccessModule, getTrialDaysLeft } from "@/features/subscription/subscription.rules";

import type { ModuleSlug } from "@/features/subscription/subscription.types";

/**
 * Acesso da empresa atual aos módulos. Enquanto carrega, ou se a consulta
 * falhar, nada é bloqueado: quem protege os dados de verdade é o banco.
 */
export function useModuleAccess() {
  const { data: access, isLoading } = useSubscriptionAccessQuery();

  return {
    isLoading,
    access,
    isActive: access?.isActive ?? true,
    trialDaysLeft: getTrialDaysLeft(access?.subscription ?? null),
    canAccess: (module: ModuleSlug | undefined) =>
      !module || !access || canAccessModule(access, module),
  };
}

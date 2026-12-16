import { Link } from "react-router-dom";

import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";

/** Aviso discreto de dias restantes do teste grátis. */
export function TrialBadge() {
  const { trialDaysLeft } = useModuleAccess();

  if (trialDaysLeft === null) {
    return null;
  }

  return (
    <Link
      to="/subscription"
      className="hidden rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 transition hover:bg-amber-100 sm:inline-flex lg:hidden xl:inline-flex"
    >
      Teste grátis: {trialDaysLeft} dia(s)
    </Link>
  );
}

import type { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { FullScreenLoading } from "@/app/FullScreenLoading";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useHasOrganizationQuery } from "@/features/organization/hooks/organization.queries";

interface ProtectedRouteProps extends PropsWithChildren {
  /** Tela de criar empresa: só para quem ainda não tem uma. */
  onboarding?: boolean;
}

/**
 * Exige login e uma empresa. Sem empresa, manda para "Criar minha empresa".
 * Se a verificação da empresa falhar (ex.: sem internet), deixa passar:
 * quem protege os dados é o banco.
 */
export function ProtectedRoute({ children, onboarding = false }: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const organization = useHasOrganizationQuery(Boolean(user));

  if (loading || (user && organization.isLoading)) {
    return <FullScreenLoading />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!onboarding && organization.data === false) {
    return <Navigate to="/onboarding" replace />;
  }

  if (onboarding && organization.data === true) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

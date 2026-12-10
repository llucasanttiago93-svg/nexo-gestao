import type { PropsWithChildren } from "react";

import { ModuleLockedNotice } from "@/features/subscription/components/ModuleLockedNotice";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";
import { Subscription } from "@/pages/subscription/Subscription";

import type { ModuleSlug } from "@/features/subscription/subscription.types";

interface ModuleGateProps extends PropsWithChildren {
  module?: ModuleSlug;
  /** A tela continua aberta mesmo com a assinatura vencida (assinatura, configurações). */
  allowWhenInactive?: boolean;
}

/** Mostra a tela só se o plano da empresa permitir; senão, explica o motivo. */
export function ModuleGate({ module, allowWhenInactive = false, children }: ModuleGateProps) {
  const { isActive, canAccess } = useModuleAccess();

  if (!isActive && !allowWhenInactive) {
    return <Subscription />;
  }

  if (!canAccess(module)) {
    return <ModuleLockedNotice />;
  }

  return children;
}

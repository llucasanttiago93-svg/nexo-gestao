import type { PropsWithChildren } from "react";

import { PermissionDeniedNotice } from "@/features/permissions/components/PermissionDeniedNotice";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { ModuleLockedNotice } from "@/features/subscription/components/ModuleLockedNotice";
import { useModuleAccess } from "@/features/subscription/hooks/useModuleAccess";
import { Subscription } from "@/pages/subscription/Subscription";

import type { PermissionKey } from "@/features/permissions/permissions.types";
import type { ModuleSlug } from "@/features/subscription/subscription.types";

interface ModuleGateProps extends PropsWithChildren {
  module?: ModuleSlug;
  permission?: PermissionKey;
  /** A tela continua aberta mesmo com a assinatura vencida (assinatura, configurações). */
  allowWhenInactive?: boolean;
}

/** Mostra a tela só se o plano da empresa e o papel do usuário permitirem. */
export function ModuleGate({ module, permission, allowWhenInactive = false, children }: ModuleGateProps) {
  const { isActive, canAccess } = useModuleAccess();
  const { can } = usePermissions();

  if (!isActive && !allowWhenInactive) {
    return <Subscription />;
  }

  if (!canAccess(module)) {
    return <ModuleLockedNotice />;
  }

  if (!can(permission)) {
    return <PermissionDeniedNotice />;
  }

  return children;
}

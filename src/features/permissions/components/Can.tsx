import type { PropsWithChildren, ReactNode } from "react";

import { usePermissions } from "@/features/permissions/hooks/usePermissions";

import type { PermissionKey } from "@/features/permissions/permissions.types";

interface CanProps extends PropsWithChildren {
  permission: PermissionKey;
  /** O que mostrar quando o papel não permite (padrão: nada). */
  fallback?: ReactNode;
}

/** Mostra o conteúdo só para quem tem a permissão. */
export function Can({ permission, fallback = null, children }: CanProps) {
  const { can } = usePermissions();

  return can(permission) ? children : fallback;
}

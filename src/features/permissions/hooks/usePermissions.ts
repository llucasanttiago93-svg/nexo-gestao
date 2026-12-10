import { useCurrentPermissionsQuery } from "@/features/permissions/hooks/permissions.queries";
import {
  hasPermission,
  UNCONTROLLED_PERMISSIONS,
} from "@/features/permissions/permissions.rules";

import type { PermissionKey } from "@/features/permissions/permissions.types";

/**
 * O que o papel do usuário permite. Enquanto carrega, ou se a consulta falhar,
 * nada é escondido: quem protege os dados de verdade é o banco.
 */
export function usePermissions() {
  const { data, isLoading } = useCurrentPermissionsQuery();
  const set = data ?? UNCONTROLLED_PERMISSIONS;

  return {
    isLoading,
    roleSlug: set.roleSlug,
    can: (permission: PermissionKey | undefined) => hasPermission(set, permission),
  };
}

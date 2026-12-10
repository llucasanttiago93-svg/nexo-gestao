import { useQuery } from "@tanstack/react-query";

import { permissionsQueryKeys } from "@/features/permissions/hooks/permissions.keys";
import { getCurrentPermissions } from "@/features/permissions/services/permissions.service";

export function useCurrentPermissionsQuery() {
  return useQuery({
    queryKey: permissionsQueryKeys.current,
    queryFn: getCurrentPermissions,
    staleTime: 5 * 60 * 1000,
  });
}

import { useQuery } from "@tanstack/react-query";

import {
  userRolesQueryKeys,
  usersQueryKeys,
} from "@/features/users/hooks/users.keys";
import {
  getAvailableUserRoles,
  getOrganizationUsers,
} from "@/features/users/services/users.service";

export function useOrganizationUsers(organizationId: string | null) {
  return useQuery({
    queryKey: organizationId
      ? usersQueryKeys.organization(organizationId)
      : usersQueryKeys.all,

    queryFn: () => {
      if (!organizationId) {
        throw new Error("Não foi possível identificar sua empresa. Entre de novo no sistema.");
      }

      return getOrganizationUsers(organizationId);
    },

    enabled: Boolean(organizationId),
  });
}

export function useAvailableUserRoles() {
  return useQuery({
    queryKey: userRolesQueryKeys.all,
    queryFn: getAvailableUserRoles,
  });
}

import { useQuery } from "@tanstack/react-query";

import {
  getCurrentOrganization,
  getCurrentOrganizationId,
  getCurrentOrganizationMember,
  hasOrganization,
} from "@/features/organization/services/organization.service";

export const organizationQueryKeys = {
  all: ["organization"] as const,

  current: () =>
    [...organizationQueryKeys.all, "current"] as const,

  currentId: () =>
    [...organizationQueryKeys.all, "current-id"] as const,

  currentMember: () =>
    [...organizationQueryKeys.all, "current-member"] as const,

  membership: () =>
    [...organizationQueryKeys.all, "membership"] as const,
};

export function useCurrentOrganizationQuery() {
  return useQuery({
    queryKey: organizationQueryKeys.current(),
    queryFn: getCurrentOrganization,
  });
}

export function useCurrentOrganizationIdQuery() {
  return useQuery({
    queryKey: organizationQueryKeys.currentId(),
    queryFn: getCurrentOrganizationId,
  });
}

export function useCurrentOrganizationMemberQuery() {
  return useQuery({
    queryKey: organizationQueryKeys.currentMember(),
    queryFn: getCurrentOrganizationMember,
  });
}
/** Se o usuário já tem empresa (usado para mandar ao cadastro da empresa). */
export function useHasOrganizationQuery(enabled: boolean) {
  return useQuery({
    queryKey: organizationQueryKeys.membership(),
    queryFn: hasOrganization,
    enabled,
    staleTime: Infinity,
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { usersQueryKeys } from "@/features/users/hooks/users.keys";
import { inviteOrganizationUser } from "@/features/users/services/invitations.service";
import { updateOrganizationMemberRole } from "@/features/users/services/users.service";

import type { InviteOrganizationUserInput } from "@/features/users/users.types";

interface UpdateUserRoleInput {
  organizationId: string;
  userId: string;
  roleId: string;
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ organizationId, userId, roleId }: UpdateUserRoleInput) =>
      updateOrganizationMemberRole(organizationId, userId, roleId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: usersQueryKeys.organization(variables.organizationId),
      });
    },
  });
}

export function useInviteOrganizationUser() {
  return useMutation({
    mutationFn: (input: InviteOrganizationUserInput) =>
      inviteOrganizationUser(input),
  });
}

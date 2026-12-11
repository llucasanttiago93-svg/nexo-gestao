import { useState } from "react";

import { useCurrentOrganizationIdQuery } from "@/features/organization/hooks/organization.queries";
import { getErrorMessage } from "@/utils/errors";
import {
  useInviteOrganizationUser,
  useUpdateUserRole,
} from "@/features/users/hooks/users.mutations";
import {
  useAvailableUserRoles,
  useOrganizationUsers,
} from "@/features/users/hooks/users.queries";

import type { InviteOrganizationUserInput } from "@/features/users/users.types";

export interface UsersFeedback {
  type: "success" | "error";
  message: string;
}

/** Dados e ações da tela de usuários: listagem, troca de perfil e convite. */
export function useUsersPage() {
  const organizationIdQuery = useCurrentOrganizationIdQuery();
  const organizationId = organizationIdQuery.data ?? null;

  const usersQuery = useOrganizationUsers(organizationId);
  const rolesQuery = useAvailableUserRoles();
  const updateRoleMutation = useUpdateUserRole();
  const inviteMutation = useInviteOrganizationUser();

  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<UsersFeedback | null>(null);

  const queries = [organizationIdQuery, usersQuery, rolesQuery];

  function changeRole(userId: string, roleId: string) {
    if (!organizationId) return;

    setUpdatingUserId(userId);
    updateRoleMutation.mutate(
      { organizationId, userId, roleId },
      { onSettled: () => setUpdatingUserId(null) },
    );
  }

  function openInvite() {
    setFeedback(null);
    setIsInviteModalOpen(true);
  }

  function invite(input: InviteOrganizationUserInput) {
    setFeedback(null);
    inviteMutation.mutate(input, {
      onSuccess: () => {
        setIsInviteModalOpen(false);
        setFeedback({ type: "success", message: "Convite enviado com sucesso." });
      },
      onError: (error) => {
        setFeedback({
          type: "error",
          message: getErrorMessage(error, "Não foi possível enviar o convite."),
        });
      },
    });
  }

  return {
    isLoading: queries.some((query) => query.isLoading),
    isError: queries.some((query) => query.isError),
    users: usersQuery.data ?? [],
    roles: rolesQuery.data ?? [],
    updatingUserId,
    feedback,
    isInviteModalOpen,
    isInviting: inviteMutation.isPending,
    changeRole,
    openInvite,
    closeInvite: () => setIsInviteModalOpen(false),
    invite,
  };
}

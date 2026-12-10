import { useState, type FormEvent } from "react";

import {
  normalizeInvite,
  validateInvite,
} from "@/features/users/services/invitation.validation";

import type { InviteOrganizationUserInput } from "@/features/users/users.types";

export interface InviteRoleOption {
  id: string;
  name: string;
  slug?: string;
}

/** Estado e validação do formulário de convite. */
export function useInviteUserForm(
  roles: InviteRoleOption[],
  onSubmit: (input: InviteOrganizationUserInput) => void,
) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState(
    roles.find((role) => role.slug !== "owner")?.id ?? "",
  );
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = normalizeInvite({ name, email, roleId });
    const validationError = validateInvite(input, roles);

    setError(validationError ?? "");

    if (!validationError) {
      onSubmit(input);
    }
  }

  return {
    fields: { name, email, roleId },
    setName,
    setEmail,
    setRoleId,
    error,
    handleSubmit,
  };
}

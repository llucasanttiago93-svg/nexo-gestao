import type {
  InviteOrganizationUserInput,
  UserRole,
} from "@/features/users/users.types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type RoleOption = Pick<UserRole, "id"> & { slug?: string };

/** Remove espaços do nome e deixa o e-mail em minúsculas. */
export function normalizeInvite(
  input: InviteOrganizationUserInput,
): InviteOrganizationUserInput {
  return {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    roleId: input.roleId,
  };
}

/** Devolve a mensagem do primeiro problema encontrado, ou `null` se o convite é válido. */
export function validateInvite(
  input: InviteOrganizationUserInput,
  roles: RoleOption[],
): string | null {
  if (input.name.length < 2) {
    return "Informe o nome do usuário.";
  }

  if (!EMAIL_PATTERN.test(input.email)) {
    return "Informe um e-mail válido.";
  }

  if (!input.roleId) {
    return "Selecione um perfil.";
  }

  if (roles.find((role) => role.id === input.roleId)?.slug === "owner") {
    return "Não é permitido convidar outro proprietário.";
  }

  return null;
}

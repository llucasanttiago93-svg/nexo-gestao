import type { UserRoleSlug } from "@/features/users/users.types";

export const ROLE_LABELS: Record<UserRoleSlug, string> = {
  owner: "Proprietário",
  admin: "Administrador",
  sales: "Vendedor",
  finance: "Financeiro",
  inventory: "Estoquista",
};

/** Nome do papel para exibir; papéis desconhecidos aparecem como vieram. */
export function getRoleLabel(role: string | null | undefined): string {
  return role ? (ROLE_LABELS[role as UserRoleSlug] ?? role) : "";
}

/** Nome exibido para um membro da equipe. */
export function getMemberDisplayName(fullName: string | null, isCurrentUser: boolean): string {
  if (isCurrentUser) {
    return fullName ? `${fullName} (você)` : "Você";
  }

  return fullName ?? "Usuário sem nome";
}

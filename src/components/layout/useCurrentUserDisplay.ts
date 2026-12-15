import { useAuth } from "@/features/auth/hooks/useAuth";
import { useCurrentOrganizationMemberQuery } from "@/features/organization/hooks/organization.queries";
import { getRoleLabel } from "@/features/users/users.constants";

/** "Ana Souza" → "AS"; um nome só → as duas primeiras letras. */
function getInitials(name: string): string {
  // Só letras e números: "Ana (Loja)" não vira "A(".
  const parts = name.split("@")[0].replace(/[^\p{L}\p{N}\s]/gu, " ").trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/** Nome, iniciais e papel do usuário logado, para o cabeçalho. */
export function useCurrentUserDisplay() {
  const { user, signOut } = useAuth();
  const member = useCurrentOrganizationMemberQuery();

  const fullName = String(user?.user_metadata?.full_name ?? "").trim();
  const name = fullName || user?.email || "";

  return {
    name,
    email: user?.email ?? "",
    initials: getInitials(fullName || (user?.email ?? "?")),
    roleLabel: getRoleLabel(member.data?.role),
    signOut,
  };
}

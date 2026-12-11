import { SystemError } from "@/utils/errors";

import type {
  OrganizationUser,
  UserRole,
  UserRoleSlug,
} from "@/features/users/users.types";

export interface RoleRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_system: boolean;
}

export interface OrganizationMemberRow {
  user_id: string;
  organization_id: string;
  role_id: string;
  created_at: string;
  role: RoleRow | RoleRow[] | null;
}

export function mapRole(row: RoleRow): UserRole {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug as UserRoleSlug,
    description: row.description,
    isSystem: row.is_system,
  };
}

export function mapOrganizationUser(
  row: OrganizationMemberRow,
): OrganizationUser {
  const roleRow = Array.isArray(row.role) ? row.role[0] : row.role;

  if (!roleRow) {
    throw new SystemError("Não foi possível carregar a equipe", `Membro sem papel válido: ${JSON.stringify(row)}`);
  }

  return {
    userId: row.user_id,
    organizationId: row.organization_id,
    roleId: row.role_id,
    role: mapRole(roleRow),
    fullName: null,
    createdAt: row.created_at,
  };
}

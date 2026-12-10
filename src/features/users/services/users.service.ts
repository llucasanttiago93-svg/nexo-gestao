import { findOrganizationMembers, updateMemberRole } from "@/features/users/repositories/members.repository";
import { findProfileNames } from "@/features/users/repositories/profiles.repository";
import { findAssignableRoles } from "@/features/users/repositories/roles.repository";

import type {
  OrganizationUser,
  UserRole,
} from "@/features/users/users.types";

export async function getOrganizationUsers(
  organizationId: string,
): Promise<OrganizationUser[]> {
  const members = await findOrganizationMembers(organizationId);
  const names = await findProfileNames(members.map((member) => member.userId));

  return members.map((member) => ({
    ...member,
    fullName: names.get(member.userId)?.trim() || null,
  }));
}

export function getAvailableUserRoles(): Promise<UserRole[]> {
  return findAssignableRoles();
}

export function updateOrganizationMemberRole(
  organizationId: string,
  userId: string,
  roleId: string,
): Promise<void> {
  return updateMemberRole(organizationId, userId, roleId);
}

/** Nome de cada usuário pelo id (sem nome, fica de fora). */
export async function getMemberNames(userIds: string[]): Promise<Map<string, string>> {
  const names = await findProfileNames(userIds);
  const result = new Map<string, string>();

  names.forEach((name, id) => {
    if (name?.trim()) result.set(id, name.trim());
  });

  return result;
}

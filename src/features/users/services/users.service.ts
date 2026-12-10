import { findOrganizationMembers, updateMemberRole } from "@/features/users/repositories/members.repository";
import { findAssignableRoles } from "@/features/users/repositories/roles.repository";

import type {
  OrganizationUser,
  UserRole,
} from "@/features/users/users.types";

export function getOrganizationUsers(
  organizationId: string,
): Promise<OrganizationUser[]> {
  return findOrganizationMembers(organizationId);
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

import { getTenantScope } from "@/features/organization/services/organization.service";
import {
  findMemberRole,
  findRolePermissions,
} from "@/features/permissions/repositories/permissions.repository";
import {
  buildPermissionSet,
  FULL_ACCESS_ROLE,
  UNCONTROLLED_PERMISSIONS,
} from "@/features/permissions/permissions.rules";

import type { PermissionSet } from "@/features/permissions/permissions.types";

/** Permissões do usuário logado na empresa atual. */
export async function getCurrentPermissions(): Promise<PermissionSet> {
  const scope = await getTenantScope();
  const member = await findMemberRole(scope.organizationId, scope.userId);

  if (!member) {
    return UNCONTROLLED_PERMISSIONS;
  }

  if (member.roleSlug === FULL_ACCESS_ROLE || !member.roleId) {
    return buildPermissionSet(member.roleSlug, []);
  }

  return buildPermissionSet(member.roleSlug, await findRolePermissions(member.roleId));
}

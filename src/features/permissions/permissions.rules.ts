import type { PermissionKey, PermissionSet } from "@/features/permissions/permissions.types";

/** Papel com acesso total, independente da lista de permissões. */
export const FULL_ACCESS_ROLE = "owner";

export function toPermissionKey(module: string, action: string): string {
  return `${module}.${action}`;
}

export function buildPermissionSet(
  roleSlug: string | null,
  pairs: { module: string; action: string }[],
): PermissionSet {
  return {
    controlled: true,
    roleSlug,
    keys: new Set(pairs.map((pair) => toPermissionKey(pair.module, pair.action))),
  };
}

export const UNCONTROLLED_PERMISSIONS: PermissionSet = {
  controlled: false,
  roleSlug: null,
  keys: new Set(),
};

/** Diz se o usuário pode fazer a ação. Sem permissão pedida, sempre pode. */
export function hasPermission(set: PermissionSet, permission: PermissionKey | undefined): boolean {
  if (!permission || !set.controlled || set.roleSlug === FULL_ACCESS_ROLE) {
    return true;
  }

  return set.keys.has(permission);
}

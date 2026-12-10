export type UserRoleSlug =
  | "owner"
  | "admin"
  | "sales"
  | "finance"
  | "inventory";

export interface UserRole {
  id: string;
  name: string;
  slug: UserRoleSlug;
  description: string | null;
  isSystem: boolean;
}

export interface OrganizationUser {
  userId: string;
  organizationId: string;
  roleId: string;
  role: UserRole;
  /** Nome do perfil (profiles.full_name); vazio se a pessoa não informou. */
  fullName: string | null;
  createdAt: string;
}

export interface UserPermission {
  id: string;
  module: string;
  action: string;
  name: string;
  description: string | null;
}

export interface UserPermissionKey {
  module: string;
  action: string;
}
export interface InviteOrganizationUserInput {
  name: string;
  email: string;
  roleId: string;
}

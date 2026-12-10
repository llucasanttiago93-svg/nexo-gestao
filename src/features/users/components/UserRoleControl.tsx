import { usePermissions } from "@/features/permissions/hooks/usePermissions";
import { UserRoleSelect } from "@/features/users/components/UserRoleSelect";

import type { OrganizationUser, UserRole } from "@/features/users/users.types";

interface UserRoleControlProps {
  user: OrganizationUser;
  roles: UserRole[];
  isCurrentUser: boolean;
  isUpdating: boolean;
  onRoleChange: (userId: string, roleId: string) => void;
}

/** Troca de papel de um membro; o proprietário e o próprio usuário não mudam aqui. */
export function UserRoleControl({ user, roles, isCurrentUser, isUpdating, onRoleChange }: UserRoleControlProps) {
  const { can } = usePermissions();

  if (user.role.slug === "owner") {
    return <span className="text-sm text-gray-500">Proprietário</span>;
  }

  return (
    <UserRoleSelect
      roles={roles}
      value={user.roleId}
      disabled={isCurrentUser || isUpdating || !can("users.edit")}
      onChange={(roleId) => onRoleChange(user.userId, roleId)}
    />
  );
}

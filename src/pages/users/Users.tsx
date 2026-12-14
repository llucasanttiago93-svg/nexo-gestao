import { useAuth } from "@/features/auth/hooks/useAuth";
import { InviteUserModal } from "@/features/users/components/InviteUserModal";
import { UsersEmptyState } from "@/features/users/components/UsersEmptyState";
import { UsersFeedbackBanner } from "@/features/users/components/UsersFeedbackBanner";
import { UsersMobileList } from "@/features/users/components/UsersMobileList";
import { UsersTable } from "@/features/users/components/UsersTable";
import { useUsersPage } from "@/features/users/hooks/useUsersPage";
import { Can } from "@/features/permissions/components/Can";

export function Users() {
  const { user } = useAuth();
  const page = useUsersPage();

  if (page.isLoading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-gray-500">Carregando usuários...</p>
      </div>
    );
  }

  if (page.isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          Não foi possível carregar os usuários
        </h2>
        <p className="mt-1 text-sm text-red-700">
          Tente novamente. Se o problema continuar, verifique as permissões da organização.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Usuários</h1>
          <p className="mt-1 text-sm text-gray-500">
            Quem usa o sistema com você e o que cada pessoa pode fazer.
          </p>
        </div>

        <Can permission="users.invite">
          <button
            type="button"
            onClick={page.openInvite}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Convidar usuário
          </button>
        </Can>
      </div>

      {page.feedback && <UsersFeedbackBanner feedback={page.feedback} />}

      {page.users.length === 0 ? (
        <UsersEmptyState />
      ) : (
        <>
          <UsersTable
            users={page.users}
            roles={page.roles}
            currentUserId={user?.id ?? null}
            updatingUserId={page.updatingUserId}
            onRoleChange={page.changeRole}
          />
          <UsersMobileList
            users={page.users}
            roles={page.roles}
            currentUserId={user?.id ?? null}
            updatingUserId={page.updatingUserId}
            onRoleChange={page.changeRole}
          />
        </>
      )}

      {page.isInviteModalOpen && (
        <InviteUserModal
          roles={page.roles}
          isSubmitting={page.isInviting}
          onClose={page.closeInvite}
          onSubmit={page.invite}
        />
      )}
    </div>
  );
}

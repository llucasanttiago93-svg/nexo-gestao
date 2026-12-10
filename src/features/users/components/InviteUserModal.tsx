import { InviteUserFields } from "@/features/users/components/InviteUserFields";
import {
  useInviteUserForm,
  type InviteRoleOption,
} from "@/features/users/hooks/useInviteUserForm";

import type { InviteOrganizationUserInput } from "@/features/users/users.types";

interface InviteUserModalProps {
  roles: InviteRoleOption[];
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (input: InviteOrganizationUserInput) => void;
}

export function InviteUserModal({
  roles,
  isSubmitting,
  onClose,
  onSubmit,
}: InviteUserModalProps) {
  const form = useInviteUserForm(roles, onSubmit);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="invite-user-title"
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="invite-user-title" className="text-xl font-semibold text-gray-900">
              Convidar usuário
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Enviaremos um convite por e-mail.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Fechar"
            className="rounded-lg px-3 py-1 text-xl text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        <form onSubmit={form.handleSubmit} className="mt-6 space-y-4">
          <InviteUserFields
            fields={form.fields}
            roles={roles}
            disabled={isSubmitting}
            onNameChange={form.setName}
            onEmailChange={form.setEmail}
            onRoleChange={form.setRoleId}
          />

          {form.error && (
            <p role="alert" className="text-sm text-red-600">
              {form.error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting || roles.length === 0}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Enviando..." : "Enviar convite"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

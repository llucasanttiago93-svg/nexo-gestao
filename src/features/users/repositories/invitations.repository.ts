import { supabase } from "@/lib/supabase";
import { SystemError } from "@/utils/errors";

import type { InviteOrganizationUserInput } from "@/features/users/users.types";

interface InviteFunctionResponse {
  success: boolean;
  message?: string;
  error?: string;
}

const FALLBACK_INVITE_ERROR = "Não foi possível enviar o convite.";

/** Lê a mensagem de erro que a Edge Function devolveu no corpo da resposta. */
async function readFunctionErrorMessage(error: { context?: unknown }): Promise<string | null> {
  if (!(error.context instanceof Response)) {
    return null;
  }

  try {
    const body = (await error.context.json()) as InviteFunctionResponse;
    return body.error ?? null;
  } catch {
    return null;
  }
}

/** Chama a Edge Function que cria o convite e envia o e-mail. */
export async function sendInvitation(
  input: InviteOrganizationUserInput,
): Promise<void> {
  const { data, error } =
    await supabase.functions.invoke<InviteFunctionResponse>(
      "invite-organization-user",
      { body: input },
    );

  if (error) {
    const message = await readFunctionErrorMessage(error);
    if (message) throw new Error(message);
    throw new SystemError(FALLBACK_INVITE_ERROR, `Função invite-organization-user: ${error.message}`);
  }

  if (!data?.success) {
    throw new Error(data?.error || FALLBACK_INVITE_ERROR);
  }
}

/** Executa a função do banco que vincula o usuário logado à organização do convite. */
export async function acceptInvitationById(
  invitationId: string,
): Promise<boolean> {
  const { data, error } = await supabase.rpc(
    "accept_organization_invitation",
    { p_invitation_id: invitationId },
  );

  if (error) {
    throw error;
  }

  return Boolean(data?.success);
}

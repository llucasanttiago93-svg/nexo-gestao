import {
  exchangeCodeForSession,
  findSession,
  verifyInviteToken,
} from "@/features/auth/repositories/auth.repository";
import {
  acceptInvitationById,
  sendInvitation,
} from "@/features/users/repositories/invitations.repository";
import { normalizeInvite } from "@/features/users/services/invitation.validation";

import type { InviteOrganizationUserInput } from "@/features/users/users.types";

export function inviteOrganizationUser(
  input: InviteOrganizationUserInput,
): Promise<void> {
  return sendInvitation(normalizeInvite(input));
}

/** Parâmetros que chegam no link do e-mail de convite. */
export interface InvitationLinkParams {
  invitationId: string | null;
  tokenHash: string | null;
  tokenType: string | null;
  authCode: string | null;
}

export type AcceptInvitationResult =
  | { status: "accepted" }
  | { status: "login-required"; returnTo: string };

/** Troca o token ou código do link por uma sessão, quando houver. */
async function authenticateFromLink(params: InvitationLinkParams) {
  if (params.tokenHash && params.tokenType === "invite") {
    await verifyInviteToken(params.tokenHash);
  } else if (params.authCode) {
    await exchangeCodeForSession(params.authCode);
  }
}

/**
 * Fluxo completo de aceite: autentica pelo link, exige login se não houver
 * sessão e então vincula o usuário à organização.
 */
export async function acceptInvitationFromLink(
  params: InvitationLinkParams,
  hasCurrentUser: boolean,
): Promise<AcceptInvitationResult> {
  const { invitationId } = params;

  if (!invitationId) {
    throw new Error("O link não contém um identificador de convite válido.");
  }

  await authenticateFromLink(params);

  const session = await findSession();

  if (!session?.user && !hasCurrentUser) {
    const returnTo = `/accept-invitation?invitation=${encodeURIComponent(invitationId)}`;

    return { status: "login-required", returnTo };
  }

  if (!(await acceptInvitationById(invitationId))) {
    throw new Error("O convite não pôde ser aceito.");
  }

  return { status: "accepted" };
}

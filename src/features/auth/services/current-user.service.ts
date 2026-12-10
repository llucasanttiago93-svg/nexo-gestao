import {
  findAuthenticatedUser,
  findSessionUserId,
} from "@/features/auth/repositories/auth.repository";

/** Devolve o id do usuário logado ou lança erro se não houver sessão. */
export async function getCurrentUserId(): Promise<string> {
  const sessionUserId = await findSessionUserId();

  if (sessionUserId) {
    return sessionUserId;
  }

  const user = await findAuthenticatedUser();

  if (!user) {
    throw new Error("Sua sessão expirou. Entre de novo no sistema.");
  }

  return user.id;
}

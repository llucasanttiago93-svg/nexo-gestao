import { findAuthenticatedUser } from "@/features/auth/repositories/auth.repository";

/** Devolve o id do usuário logado ou lança erro se não houver sessão. */
export async function getCurrentUserId(): Promise<string> {
  const user = await findAuthenticatedUser();

  if (!user) {
    throw new Error("Usuário não autenticado.");
  }

  return user.id;
}

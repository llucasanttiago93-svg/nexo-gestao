import {
  insertProfile,
  signInWithPassword,
  signOutSession,
  signUpWithPassword,
} from "@/features/auth/repositories/auth.repository";

export async function signIn(
  email: string,
  password: string,
): Promise<void> {
  await signInWithPassword(email, password);
}

/**
 * Cria a conta e, quando o Supabase já devolve uma sessão ativa
 * (sem confirmação de e-mail), cria também o perfil do usuário.
 */
export async function signUp(
  email: string,
  password: string,
  fullName: string,
): Promise<void> {
  const { user, session } = await signUpWithPassword(
    email,
    password,
    fullName,
  );

  if (user && session) {
    await insertProfile(user.id, fullName);
  }
}

export async function signOut(): Promise<void> {
  await signOutSession();
}

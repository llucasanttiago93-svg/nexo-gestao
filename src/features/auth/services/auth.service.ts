import {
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
  // O perfil (com o nome) é criado pelo banco, no gatilho on_auth_user_created_profile.
  await signUpWithPassword(email, password, fullName);
}

export async function signOut(): Promise<void> {
  await signOutSession();
}

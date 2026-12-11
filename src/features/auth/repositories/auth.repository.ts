import type {
  AuthChangeEvent,
  Session,
  User,
} from "@supabase/supabase-js";

import { throwIfError } from "@/lib/database-error";
import { supabase } from "@/lib/supabase";

export async function findAuthenticatedUser(): Promise<User | null> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  return user;
}

/**
 * Id do usuário da sessão guardada no navegador, sem ir ao servidor de login.
 * Serve para filtrar consultas: quem garante o acesso é o RLS, que confere o token.
 */
export async function findSessionUserId(): Promise<string | null> {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session?.user.id ?? null;
}

export async function findSession(): Promise<Session | null> {
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return session;
}

export function subscribeToAuthChanges(
  callback: (event: AuthChangeEvent, session: Session | null) => void,
): () => void {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);

  return () => subscription.unsubscribe();
}

export async function signInWithPassword(
  email: string,
  password: string,
): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function signUpWithPassword(
  email: string,
  password: string,
  fullName: string,
): Promise<{ user: User | null; session: Session | null }> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

export async function insertProfile(
  userId: string,
  fullName: string,
): Promise<void> {
  const { error } = await supabase
    .from("profiles")
    .insert({
      id: userId,
      full_name: fullName,
    });

  throwIfError(error, "Não foi possível salvar o seu nome no cadastro");
}

export async function signOutSession(): Promise<void> {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}

export async function verifyInviteToken(
  tokenHash: string,
): Promise<void> {
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "invite",
  });

  if (error) {
    throw error;
  }
}

export async function exchangeCodeForSession(
  code: string,
): Promise<void> {
  const { error } =
    await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    throw error;
  }
}

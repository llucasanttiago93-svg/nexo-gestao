import { useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import type { Session } from "@supabase/supabase-js";

import { AuthContext } from "@/features/auth/auth.context";
import {
  findSession,
  subscribeToAuthChanges,
} from "@/features/auth/repositories/auth.repository";
import {
  signIn,
  signOut,
  signUp,
} from "@/features/auth/services/auth.service";

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const lastUserId = useRef<string | null>(null);

  useEffect(() => {
    findSession()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));

    return subscribeToAuthChanges((_event, nextSession) => {
      const nextUserId = nextSession?.user.id ?? null;

      // Outro usuário (ou ninguém): o cache não pode mostrar dados da empresa anterior.
      if (lastUserId.current !== null && lastUserId.current !== nextUserId) {
        queryClient.clear();
      }

      lastUserId.current = nextUserId;
      setSession(nextSession);
    });
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        session,
        loading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

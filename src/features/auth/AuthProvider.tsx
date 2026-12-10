import {
  useEffect,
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

  useEffect(() => {
    findSession()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setLoading(false));

    return subscribeToAuthChanges((_event, nextSession) => {
      setSession(nextSession);
    });
  }, []);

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

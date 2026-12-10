import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { acceptInvitationFromLink } from "@/features/users/services/invitations.service";
import { getErrorMessage } from "@/utils/errors";

export type AcceptInvitationStatus = "loading" | "success" | "error";

const REDIRECT_DELAY_MS = 1800;

/** Processa o link de convite ao abrir a página e devolve o status para a tela. */
export function useAcceptInvitation() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [status, setStatus] = useState<AcceptInvitationStatus>("loading");
  const [message, setMessage] = useState("Validando seu convite...");

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    const params = {
      invitationId: searchParams.get("invitation"),
      tokenHash: searchParams.get("token_hash"),
      tokenType: searchParams.get("type"),
      authCode: searchParams.get("code"),
    };

    acceptInvitationFromLink(params, Boolean(user))
      .then((result) => {
        if (result.status === "login-required") {
          navigate(`/login?returnTo=${encodeURIComponent(result.returnTo)}`, {
            replace: true,
          });
          return;
        }

        if (cancelled) return;

        setStatus("success");
        setMessage("Convite aceito! Seu acesso à organização foi liberado.");

        window.setTimeout(() => {
          if (!cancelled) navigate("/dashboard", { replace: true });
        }, REDIRECT_DELAY_MS);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setStatus("error");
        setMessage(getErrorMessage(error, "Não foi possível validar o convite."));
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, searchParams, navigate]);

  return { status, message };
}

import { useState } from "react";

import { useCloseSessionMutation, useOpenSessionMutation, useSessionMovementMutation } from "@/features/pos/hooks/pos.mutations";
import { useOpenSessionQuery, useSessionDetailsQuery } from "@/features/pos/hooks/pos.queries";
import { parseBrazilianDecimal } from "@/utils/decimal";
import { getErrorMessage } from "@/utils/errors";

import type { PosMovementType } from "@/features/pos/pos.types";

type Feedback = string | null;

/** Caixa do PDV: abrir, retirada/reforço, fechar. Guarda qual janela está aberta. */
export function usePosSession() {
  const sessionQuery = useOpenSessionQuery();
  const session = sessionQuery.data ?? null;
  const details = useSessionDetailsQuery(session);
  const open = useOpenSessionMutation();
  const movement = useSessionMovementMutation();
  const close = useCloseSessionMutation();
  const [dialog, setDialog] = useState<PosMovementType | "close" | null>(null);
  const [error, setError] = useState<Feedback>(null);

  const run = (action: () => Promise<unknown>) => {
    setError(null);
    return action()
      .then(() => {
        setDialog(null);
        return true;
      })
      .catch((caught: unknown) => {
        setError(getErrorMessage(caught));
        return false;
      });
  };

  return {
    session,
    isLoading: sessionQuery.isLoading,
    loadError: sessionQuery.isError ? sessionQuery.error : null,
    retry: () => void sessionQuery.refetch(),
    details: details.data ?? null,
    dialog,
    openDialog: (next: PosMovementType | "close") => {
      setError(null);
      setDialog(next);
    },
    closeDialog: () => setDialog(null),
    error,
    openSession: (amountText: string) => void run(() => open.mutateAsync(parseBrazilianDecimal(amountText) || 0)),
    recordMovement: (amountText: string, reason: string) =>
      session && dialog && dialog !== "close"
        ? void run(() => movement.mutateAsync({ sessionId: session.id, type: dialog, amount: parseBrazilianDecimal(amountText) || 0, reason }))
        : undefined,
    closeSession: (countedText: string, notes: string) =>
      session ? void run(() => close.mutateAsync({ sessionId: session.id, countedCash: parseBrazilianDecimal(countedText) || 0, notes })) : undefined,
    isSaving: open.isPending || movement.isPending || close.isPending,
  };
}

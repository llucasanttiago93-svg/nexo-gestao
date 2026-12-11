import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  useDeleteInvoiceDraftMutation,
  useRebuildInvoiceMutation,
  useRefreshInvoiceMutation,
  useSendInvoiceMutation,
} from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Ações da tela da nota, com uma mensagem de erro simples por vez. */
export function useInvoiceActions(document: FiscalDocument) {
  const navigate = useNavigate();
  const [message, setMessage] = useState<string | null>(null);
  const send = useSendInvoiceMutation();
  const refresh = useRefreshInvoiceMutation();
  const rebuild = useRebuildInvoiceMutation();
  const remove = useDeleteInvoiceDraftMutation();

  const run = (action: () => Promise<unknown>) => {
    setMessage(null);
    action().catch((error: unknown) => setMessage(getErrorMessage(error)));
  };

  return {
    message,
    isBusy: send.isPending || refresh.isPending || rebuild.isPending || remove.isPending,
    isSending: send.isPending,
    isRefreshing: refresh.isPending,
    isRebuilding: rebuild.isPending,
    send: () => run(() => send.mutateAsync(document)),
    refresh: () => run(() => refresh.mutateAsync(document.id)),
    rebuild: () => run(() => rebuild.mutateAsync(document)),
    remove: () => run(async () => {
      await remove.mutateAsync(document);
      navigate("/invoices");
    }),
  };
}

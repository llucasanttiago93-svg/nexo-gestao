import { useState } from "react";

import { useCancelInvoiceMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

/** Janela de cancelamento: motivo, envio e mensagem de erro. */
export function useCancelInvoice(documentId: string, onDone: () => void) {
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const mutation = useCancelInvoiceMutation();

  const submit = () => {
    setMessage(null);
    mutation
      .mutateAsync({ id: documentId, reason })
      .then(() => {
        setReason("");
        onDone();
      })
      .catch((error: unknown) => setMessage(getErrorMessage(error)));
  };

  return { reason, setReason, message, submit, isPending: mutation.isPending, isValid: reason.trim().length >= 15 };
}

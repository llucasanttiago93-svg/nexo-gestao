import { useState } from "react";

import { getCorrectionProblem, getCorrectionStartText } from "@/features/fiscal/fiscal.correction.rules";
import { useSendCorrectionMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { FiscalCorrection } from "@/features/fiscal/fiscal.types";

/** Janela da carta de correção: texto (começa pela última carta), envio e mensagens. */
export function useCorrectInvoice(documentId: string, previous: FiscalCorrection[], onDone: () => void) {
  const [text, setText] = useState(() => getCorrectionStartText(previous));
  const [message, setMessage] = useState<string | null>(null);
  const mutation = useSendCorrectionMutation();

  const submit = () => {
    setMessage(null);
    mutation
      .mutateAsync({ id: documentId, text })
      .then(onDone)
      .catch((error: unknown) => setMessage(getErrorMessage(error)));
  };

  return { text, setText, message, submit, isPending: mutation.isPending, isValid: getCorrectionProblem(text) === null };
}

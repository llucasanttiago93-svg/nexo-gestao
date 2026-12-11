import { useState } from "react";

import { describeReceiptResult } from "@/features/fiscal/fiscal.receipt.rules";
import { useIssueReceiptMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { useReceiptReadinessQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { getErrorMessage } from "@/utils/errors";

import type { FiscalDocument } from "@/features/fiscal/fiscal.types";

/** Botão "Emitir cupom fiscal" do caixa: cria a NFC-e da venda e já envia. */
export function useQuickReceipt(orderId: string) {
  const readiness = useReceiptReadinessQuery();
  const mutation = useIssueReceiptMutation();
  const [document, setDocument] = useState<FiscalDocument | null>(null);
  const [error, setError] = useState<string | null>(null);

  const issue = () => {
    setError(null);
    mutation
      .mutateAsync(orderId)
      .then(setDocument)
      .catch((reason: unknown) => setError(getErrorMessage(reason)));
  };

  return {
    ready: readiness.data === true,
    checking: readiness.isLoading,
    document,
    resultText: document ? describeReceiptResult(document) : null,
    error,
    issue,
    isIssuing: mutation.isPending,
  };
}

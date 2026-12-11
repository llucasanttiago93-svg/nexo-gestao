import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";

import { queryClient } from "@/lib/queryClient";

import { financeQueryKeys } from "@/features/finance/hooks/finance.keys";
import { useStatementFile } from "@/features/finance/hooks/useStatementFile";
import { summarizeReconciliation } from "@/features/finance/finance.reconciliation.rules";
import {
  reconcileStatement,
  recordStatementEntries,
  type RecordEntriesResult,
} from "@/features/finance/services/finance.reconciliation.service";
import { getErrorMessage } from "@/utils/errors";

function describeOutcome(outcome: RecordEntriesResult) {
  if (outcome.failed === 0) {
    return { ok: true, text: `${outcome.recorded} lançamento(s) registrados no caixa.` };
  }
  const detail = getErrorMessage(outcome.lastError);
  return { ok: false, text: `${outcome.recorded} registrados e ${outcome.failed} não. ${detail}` };
}

export function useBankReconciliation() {
  const [accountId, setAccountId] = useState("");
  const [skipped, setSkipped] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<{ text: string; ok: boolean } | null>(null);
  const { statement, fileName, fileError, loadFile } = useStatementFile(() => {
    setResult(null);
    setSkipped(new Set());
  });

  const entries = useMemo(() => statement?.entries ?? [], [statement]);
  const query = useQuery({
    queryKey: [...financeQueryKeys.all, "reconciliation", accountId, fileName, entries.length],
    queryFn: () => reconcileStatement(accountId, entries),
    enabled: Boolean(accountId) && entries.length > 0,
  });
  const lines = useMemo(() => query.data ?? [], [query.data]);
  const summary = useMemo(() => summarizeReconciliation(lines), [lines]);
  const toRecord = lines
    .filter((line) => line.movementId === null && !skipped.has(line.entry.id))
    .map((line) => line.entry);

  const toggle = (entryId: string) => {
    const next = new Set(skipped);
    if (next.has(entryId)) next.delete(entryId);
    else next.add(entryId);
    setSkipped(next);
  };

  const mutation = useMutation({
    mutationFn: () => recordStatementEntries(accountId, toRecord),
    onSuccess: async (outcome) => {
      await queryClient.invalidateQueries({ queryKey: financeQueryKeys.all });
      setResult(describeOutcome(outcome));
    },
    onError: (error) => setResult({ ok: false, text: getErrorMessage(error) }),
  });

  return {
    accountId,
    setAccountId: (id: string) => {
      setResult(null);
      setAccountId(id);
    },
    statement,
    fileName,
    fileError,
    loadFile,
    lines,
    summary,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
    skipped,
    toggle,
    toRecordCount: toRecord.length,
    record: () => mutation.mutate(),
    isRecording: mutation.isPending,
    result,
  };
}

export type BankReconciliationState = ReturnType<typeof useBankReconciliation>;

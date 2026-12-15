import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { markRecentAsOpen } from "@/features/bling-import/bling-import.orders.rules";
import { readBlingBackup } from "@/features/bling-import/services/bling-import.read.service";
import { runBlingImport } from "@/features/bling-import/services/bling-import.run.service";
import { getLocalToday } from "@/utils/date-range";
import { getErrorMessage } from "@/utils/errors";

import type { ImportPlan, ImportProgress } from "@/features/bling-import/bling-import.types";

/** Escolher o .zip → conferir o resumo → importar (com andamento) → pronto. */
export function useBlingImport() {
  const queryClient = useQueryClient();
  const [fileName, setFileName] = useState("");
  const [plan, setPlan] = useState<ImportPlan | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [openFrom, setOpenFrom] = useState(getLocalToday);

  const mutation = useMutation({
    mutationFn: (current: ImportPlan) =>
      runBlingImport({ ...current, orders: markRecentAsOpen(current.orders, openFrom) }, setProgress),
    onSettled: () => queryClient.invalidateQueries(),
  });

  async function chooseFile(file: File | undefined) {
    if (!file) return;
    mutation.reset();
    setPlan(null);
    setReadError(null);
    setFileName(file.name);
    setIsReading(true);
    try {
      setPlan(readBlingBackup(new Uint8Array(await file.arrayBuffer())));
    } catch (error) {
      setReadError(getErrorMessage(error, "Não deu para ler o arquivo do Bling."));
    } finally {
      setIsReading(false);
    }
  }

  return {
    fileName,
    plan,
    isReading,
    readError,
    chooseFile,
    openFrom,
    setOpenFrom,
    start: () => plan && mutation.mutate(plan),
    retry: () => plan && mutation.mutate(plan),
    progress,
    isRunning: mutation.isPending,
    result: mutation.data ?? null,
    runError: mutation.isError ? getErrorMessage(mutation.error, "A importação parou no meio.") : null,
    reset: () => { mutation.reset(); setPlan(null); setFileName(""); setProgress(null); },
  };
}

export type BlingImport = ReturnType<typeof useBlingImport>;

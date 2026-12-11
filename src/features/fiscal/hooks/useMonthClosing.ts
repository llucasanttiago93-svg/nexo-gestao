import { useState } from "react";

import { getCurrentMonth } from "@/features/fiscal/fiscal.closing.rules";
import { useMonthClosingQuery } from "@/features/fiscal/hooks/fiscal.queries";
import { buildClosingPackage } from "@/features/fiscal/services/fiscal-closing.service";
import { getErrorMessage } from "@/utils/errors";
import { saveBlob } from "@/utils/files";

/** Fechamento do mês: escolhe o mês, mostra o resumo e baixa o pacote do contador. */
export function useMonthClosing() {
  const [month, setMonth] = useState(getCurrentMonth);
  const query = useMonthClosingQuery(month);
  const [progress, setProgress] = useState<number | null>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const download = () => {
    if (!query.data) return;
    setMessage(null);
    setProgress(0);
    buildClosingPackage(query.data, setProgress)
      .then((result) => {
        saveBlob(result.blob, result.fileName);
        setMessage(
          result.missing > 0
            ? { text: `Pacote baixado, mas ${result.missing} XML não vieram do provedor. Tente de novo mais tarde.`, ok: false }
            : { text: "Pacote baixado. É só mandar o arquivo .zip para o contador.", ok: true },
        );
      })
      .catch((error: unknown) => setMessage({ text: getErrorMessage(error), ok: false }))
      .finally(() => setProgress(null));
  };

  return { month, setMonth, query, download, progress, message };
}

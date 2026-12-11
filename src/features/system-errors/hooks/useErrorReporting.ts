import { useEffect } from "react";

import { registerErrorReporter, reportError } from "@/lib/error-reporting";
import { saveErrorReport } from "@/features/system-errors/services/system-errors.service";

/**
 * Liga o registro de erros: falhas ao carregar ou salvar dados (React Query),
 * erros na tela e erros soltos do navegador são guardados para o responsável.
 */
export function useErrorReporting() {
  useEffect(() => {
    registerErrorReporter(saveErrorReport);

    const onError = (event: ErrorEvent) => reportError(event.error ?? event.message, "Erro inesperado na tela");
    const onRejection = (event: PromiseRejectionEvent) => reportError(event.reason, "Erro inesperado na tela");

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);

    return () => {
      registerErrorReporter(null);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);
}

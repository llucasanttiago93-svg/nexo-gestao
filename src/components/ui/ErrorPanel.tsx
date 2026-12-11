import { AlertTriangle, RotateCcw } from "lucide-react";
import { Link } from "react-router-dom";

import Button from "@/components/ui/Button";
import { getErrorMessage } from "@/utils/errors";

interface ErrorPanelProps {
  /** O que falhou, em palavras simples (ex.: "Não foi possível carregar os produtos"). */
  title: string;
  error: unknown;
  /** Mostra o botão "Tentar de novo". */
  onRetry?: () => void;
  /** Mostra o link "Voltar ao início". */
  showHomeLink?: boolean;
}

/** Aviso de erro padrão: frase simples, sem detalhe técnico, e o que a pessoa pode fazer agora. */
export function ErrorPanel({ title, error, onRetry, showHomeLink = false }: ErrorPanelProps) {
  return (
    <section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 sm:p-6">
      <div className="flex gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-semibold text-red-800">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-red-700">{getErrorMessage(error)}</p>

          {(onRetry || showHomeLink) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {onRetry && (
                <Button size="sm" variant="secondary" onClick={onRetry}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Tentar de novo
                </Button>
              )}

              {showHomeLink && (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center rounded-lg px-3 py-2 text-xs font-medium text-red-800 hover:bg-red-100"
                >
                  Voltar ao início
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

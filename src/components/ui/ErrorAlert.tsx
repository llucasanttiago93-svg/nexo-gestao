import { ErrorPanel } from "@/components/ui/ErrorPanel";

interface ErrorAlertProps {
  title: string;
  error: unknown;
  /** Mostra o botão "Tentar de novo". */
  onRetry?: () => void;
}

/** Caixa vermelha com o que falhou, em palavras simples. */
export function ErrorAlert({ title, error, onRetry }: ErrorAlertProps) {
  return <ErrorPanel title={title} error={error} onRetry={onRetry} />;
}

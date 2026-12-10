import { getErrorMessage } from "@/utils/errors";

interface ErrorAlertProps {
  title: string;
  error: unknown;
  fallback?: string;
}

/** Caixa vermelha com título e a mensagem do erro. */
export function ErrorAlert({ title, error, fallback }: ErrorAlertProps) {
  return (
    <div className="rounded-xl border border-red-100 bg-red-50 p-4">
      <p className="text-sm font-medium text-red-800">{title}</p>

      <p className="mt-1 text-xs text-red-700">
        {getErrorMessage(error, fallback)}
      </p>
    </div>
  );
}

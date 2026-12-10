interface InlineAlertProps {
  message: string;
}

/** Faixa vermelha simples com uma mensagem de erro. */
export function InlineAlert({ message }: InlineAlertProps) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
    >
      {message}
    </div>
  );
}

import type { ReactNode } from "react";

interface ProductFieldProps {
  label: string;
  error?: string;
  /** Explicação curta embaixo do campo. */
  hint?: string;
  children: ReactNode;
}

/** Rótulo + campo + mensagem de erro. Tudo dentro do <label>: clicar no nome leva ao campo. */
export function ProductField({ label, error, hint, children }: ProductFieldProps) {
  return (
    <label className="block min-w-0">
      <span className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]">
        {label}
      </span>

      {children}

      {hint && !error && <span className="mt-1.5 block text-xs text-[var(--color-text-secondary)]">{hint}</span>}
      {error && <span className="mt-1.5 block text-xs text-red-600">{error}</span>}
    </label>
  );
}

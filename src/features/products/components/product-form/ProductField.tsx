import type { ReactNode } from "react";

interface ProductFieldProps {
  label: string;
  error?: string;
  /** Explicação curta embaixo do campo. */
  hint?: string;
  children: ReactNode;
}

/** Rótulo + campo + mensagem de erro. */
export function ProductField({ label, error, hint, children }: ProductFieldProps) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-sm font-medium text-[var(--color-text-primary)]">
        {label}
      </label>

      {children}

      {hint && !error && <p className="mt-1.5 text-xs text-[var(--color-text-secondary)]">{hint}</p>}
      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}

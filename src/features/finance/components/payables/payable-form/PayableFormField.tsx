import type { ReactNode } from "react";

interface PayableFormFieldProps {
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}

export function PayableFormField({ label, error, hint, children }: PayableFormFieldProps) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

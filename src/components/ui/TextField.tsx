import { forwardRef, type InputHTMLAttributes } from "react";

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  wrapperClassName?: string;
}

const BASE_CLASS =
  "h-11 w-full rounded-lg border bg-white px-3 text-sm outline-none transition placeholder:text-[var(--color-text-muted)] focus:ring-2";

const VALID_CLASS =
  "border-[var(--color-border)] focus:border-[var(--color-primary)] focus:ring-[var(--color-primary)]/10";

const INVALID_CLASS =
  "border-red-300 focus:border-red-500 focus:ring-red-100";

/** Campo de texto com rótulo e mensagem de erro, no padrão dos formulários. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ id, label, error, wrapperClassName, className = "", ...props }, ref) => (
    <div className={wrapperClassName}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]"
      >
        {label}
      </label>

      <input
        ref={ref}
        id={id}
        className={`${BASE_CLASS} ${error ? INVALID_CLASS : VALID_CLASS} ${className}`}
        {...props}
      />

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  ),
);

TextField.displayName = "TextField";

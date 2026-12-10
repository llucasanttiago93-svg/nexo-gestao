/** Classe padrão dos campos do formulário de produto. */
export function productInputClass(hasError: boolean): string {
  return [
    "h-11 w-full rounded-lg border bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none transition",
    "placeholder:text-[var(--color-text-muted)]",
    "focus:border-[var(--color-primary)] focus:ring-2 focus:ring-blue-100",
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-[var(--color-border)]",
  ].join(" ");
}

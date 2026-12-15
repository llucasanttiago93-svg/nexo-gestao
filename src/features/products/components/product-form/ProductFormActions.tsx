interface ProductFormActionsProps {
  submitLabel: string;
  isSubmitting: boolean;
  onCancel: () => void;
  /** Na edição: falso enquanto nada mudou (não há o que salvar). */
  hasChanges?: boolean;
}

export function ProductFormActions({
  submitLabel,
  isSubmitting,
  onCancel,
  hasChanges = true,
}: ProductFormActionsProps) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
        className="w-full rounded-lg border border-[var(--color-border)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--color-text-primary)] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        Cancelar
      </button>

      <button
        type="submit"
        disabled={isSubmitting || !hasChanges}
        title={hasChanges ? undefined : "Mude algum campo para salvar"}
        className="w-full rounded-lg bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? "Salvando..." : submitLabel}
      </button>
    </div>
  );
}

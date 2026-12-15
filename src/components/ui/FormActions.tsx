interface FormActionsProps {
  submitLabel: string;
  isSubmitting: boolean;
  onCancel: () => void;
  /** Na edição: falso enquanto nada mudou (não há o que salvar). */
  hasChanges?: boolean;
}

/** Botões "Cancelar" e "Salvar" do rodapé dos formulários. */
export function FormActions({
  submitLabel,
  isSubmitting,
  onCancel,
  hasChanges = true,
}: FormActionsProps) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancel}
        disabled={isSubmitting}
        className="h-11 rounded-lg border border-[var(--color-border)] bg-white px-5 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        Cancelar
      </button>

      <button
        type="submit"
        disabled={isSubmitting || !hasChanges}
        title={hasChanges ? undefined : "Mude algum campo para salvar"}
        className="h-11 rounded-lg bg-[var(--color-primary)] px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Salvando..." : submitLabel}
      </button>
    </div>
  );
}

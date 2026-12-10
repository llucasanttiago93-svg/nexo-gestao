interface ProductDangerZoneProps {
  onDelete: () => void;
}

export function ProductDangerZone({ onDelete }: ProductDangerZoneProps) {
  return (
    <section className="rounded-xl border border-red-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-red-700">Zona de perigo</h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-[var(--color-text-secondary)]">
            A exclusão do produto é permanente e não poderá ser desfeita.
          </p>
        </div>

        <button
          type="button"
          onClick={onDelete}
          className="w-full shrink-0 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:w-auto"
        >
          Excluir produto
        </button>
      </div>
    </section>
  );
}

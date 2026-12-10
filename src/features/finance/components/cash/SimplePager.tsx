interface SimplePagerProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const BUTTON_CLASS =
  "rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";

/** Paginação simples: "Página X de Y" com Anterior/Próxima. */
export function SimplePager({ page, totalPages, onPageChange }: SimplePagerProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-gray-500">
        Página <span className="font-medium text-gray-900">{page}</span> de{" "}
        <span className="font-medium text-gray-900">{totalPages}</span>
      </p>

      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(page - 1, 1))}
          className={BUTTON_CLASS}
        >
          Anterior
        </button>

        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(Math.min(page + 1, totalPages))}
          className={BUTTON_CLASS}
        >
          Próxima
        </button>
      </div>
    </div>
  );
}

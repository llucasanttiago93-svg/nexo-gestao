import { CircleCheck } from "lucide-react";

export function ReceivableTableSkeleton() {
  return (
    <>
      <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm md:block">
        <div className="animate-pulse">
          <div className="h-12 border-b border-gray-200 bg-gray-50" />

          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-5 gap-4 border-b border-gray-100 px-5 py-5 last:border-0"
            >
              <div className="h-4 rounded bg-gray-100" />
              <div className="h-4 rounded bg-gray-100" />
              <div className="h-4 rounded bg-gray-100" />
              <div className="h-4 rounded bg-gray-100" />
              <div className="ml-auto h-4 w-20 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
          >
            <div className="h-4 w-40 rounded bg-gray-100" />
            <div className="mt-3 h-3 w-28 rounded bg-gray-100" />
            <div className="mt-5 h-6 w-24 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </>
  );
}

export function ReceivableTableEmpty() {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
      <CircleCheck className="mx-auto h-9 w-9 text-gray-300" />

      <h3 className="mt-3 text-sm font-semibold text-gray-900">Nenhuma conta a receber</h3>

      <p className="mx-auto mt-1 max-w-sm text-sm text-gray-500">
        Nada a receber com esses filtros. As vendas a prazo aparecem aqui automaticamente.
      </p>
    </div>
  );
}

import { useState } from "react";

import { Pagination } from "@/components/ui/Pagination";
import { Can } from "@/features/permissions/components/Can";
import { StockAdjustForm } from "@/features/inventory/components/StockAdjustForm";
import { StockMovementsList } from "@/features/inventory/components/StockMovementsList";
import { useStockMovementsQuery } from "@/features/inventory/hooks/inventory.hooks";
import { useStockAdjustment } from "@/features/inventory/hooks/useStockAdjustment";
import { getErrorMessage } from "@/utils/errors";

const PAGE_SIZE = 10;

interface ProductStockSectionProps {
  productId: string;
  stock: number;
}

/** Estoque atual, botão de ajuste e o histórico de entradas e saídas. */
export function ProductStockSection({ productId, stock }: ProductStockSectionProps) {
  const [page, setPage] = useState(1);
  const query = useStockMovementsQuery(productId, page, PAGE_SIZE);
  const adjustment = useStockAdjustment(productId, stock);
  const data = query.data;

  return (
    <section className="space-y-4 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[var(--color-text-primary)]">Estoque</h2>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Em estoque agora: <strong className="text-slate-900">{stock}</strong>
          </p>
        </div>

        {!adjustment.open && (
          <Can permission="inventory.edit">
            <button
              type="button"
              onClick={adjustment.start}
              className="h-10 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Ajustar estoque
            </button>
          </Can>
        )}
      </div>

      {adjustment.open && <StockAdjustForm adjustment={adjustment} />}

      {query.isError && (
        <p className="text-sm text-red-600">{getErrorMessage(query.error, "Não foi possível carregar o histórico.")}</p>
      )}

      {data && data.movements.length === 0 && (
        <p className="text-sm text-slate-500">Nenhuma movimentação registrada ainda.</p>
      )}

      {data && data.movements.length > 0 && (
        <>
          <StockMovementsList movements={data.movements} />
          {data.totalPages > 1 && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalItems={data.total}
              pageSize={data.pageSize}
              isFetching={query.isFetching}
              itemLabel="movimentações"
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </section>
  );
}

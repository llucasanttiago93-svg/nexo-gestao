import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { Pagination } from "@/components/ui/Pagination";
import { StockHistoryFilters } from "@/features/inventory/components/stock-overview/StockHistoryFilters";
import { StockHistoryTable } from "@/features/inventory/components/stock-overview/StockHistoryTable";
import { useStockHistory } from "@/features/inventory/hooks/useStockHistory";

/** Todas as entradas e saídas: vendas, compras, devoluções, ajustes e lançamentos avulsos. */
export function StockHistorySection() {
  const history = useStockHistory();
  const data = history.query.data;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Entradas e saídas</h2>
        <p className="mt-1 text-sm text-slate-500">Tudo o que mexeu no estoque, de todos os produtos. Clique na venda ou na compra para abrir.</p>
      </div>

      <StockHistoryFilters filters={history.filters} hasFilters={history.hasFilters} onChange={history.update} onClear={history.clear} />

      {history.query.isLoading && <div className="h-48 animate-pulse rounded-lg bg-slate-50" />}
      {history.query.isError && (
        <ErrorPanel title="Não foi possível carregar o histórico" error={history.query.error} onRetry={() => void history.query.refetch()} />
      )}

      {data && data.movements.length === 0 && (
        <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
          {history.hasFilters
            ? "Nada encontrado com esses filtros. Tente outro período ou limpe os filtros."
            : "Nenhuma movimentação nos últimos 30 dias. Ela aparece aqui quando você vende, compra ou lança uma entrada ou saída."}
        </p>
      )}

      {data && data.movements.length > 0 && (
        <>
          <StockHistoryTable movements={data.movements} />
          {data.totalPages > 1 && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              totalItems={data.total}
              pageSize={data.pageSize}
              isFetching={history.query.isFetching}
              itemLabel="movimentações"
              onPageChange={history.setPage}
            />
          )}
        </>
      )}
    </section>
  );
}

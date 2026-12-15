import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { ListChecks, Plus } from "lucide-react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { PageTitle } from "@/components/ui/PageTitle";
import { Pagination } from "@/components/ui/Pagination";
import { Can } from "@/features/permissions/components/Can";
import { PurchasesList } from "@/features/purchases/components/PurchasesList";
import { PurchasesToolbar } from "@/features/purchases/components/PurchasesToolbar";
import { usePurchasesList } from "@/features/purchases/hooks/usePurchasesList";

export function Purchases() {
  const list = usePurchasesList();
  const { query } = list;
  const data = query.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageTitle title="Compras" description="Entrada de mercadorias dos fornecedores." />
        <div className="flex flex-col gap-2 sm:flex-row">
        <Link
          to="/purchases/reorder"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
        >
          <ListChecks className="h-4 w-4" />
          O que comprar
        </Link>
        <Can permission="purchases.create">
          <Link
            to="/purchases/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Nova compra
          </Link>
        </Can>
        </div>
      </div>

      <PurchasesToolbar list={list} />

      {query.isLoading && <p className="text-sm text-slate-500">Carregando compras...</p>}

      {query.isError && (
        <ErrorPanel title="Não foi possível carregar as compras" error={query.error} onRetry={() => void query.refetch()} />
      )}

      {data && data.purchases.length === 0 && (
        <EmptyState
          title={list.isSearching || list.period ? "Nenhuma compra com esses filtros" : "Nenhuma compra registrada"}
          description={list.isSearching || list.period ? "Mude a data da compra ou a busca." : "Quando a mercadoria chegar, registre a compra para dar entrada no estoque e lançar a conta a pagar."}
        />
      )}

      {data && data.purchases.length > 0 && (
        <>
          <PurchasesList purchases={data.purchases} />
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            totalItems={data.total}
            pageSize={data.pageSize}
            isFetching={query.isFetching}
            itemLabel="compras"
            onPageChange={list.setPage}
          />
        </>
      )}
    </div>
  );
}

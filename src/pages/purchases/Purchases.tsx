import { Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "@/components/ui/EmptyState";
import { PageTitle } from "@/components/ui/PageTitle";
import { Pagination } from "@/components/ui/Pagination";
import { Can } from "@/features/permissions/components/Can";
import { PurchasesList } from "@/features/purchases/components/PurchasesList";
import { usePurchasesQuery } from "@/features/purchases/hooks/purchases.queries";
import { getErrorMessage } from "@/utils/errors";

const PAGE_SIZE = 10;

export function Purchases() {
  const [page, setPage] = useState(1);
  const query = usePurchasesQuery({ page, pageSize: PAGE_SIZE });
  const data = query.data;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageTitle title="Compras" description="Entrada de mercadorias dos fornecedores." />
        <Can permission="purchases.create">
          <Link
            to="/purchases/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            Nova compra
          </Link>
        </Can>
      </div>

      {query.isLoading && <p className="text-sm text-slate-500">Carregando compras...</p>}

      {query.isError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {getErrorMessage(query.error, "Não foi possível carregar as compras.")}
        </p>
      )}

      {data && data.purchases.length === 0 && (
        <EmptyState
          title="Nenhuma compra registrada"
          description="Quando a mercadoria chegar, registre a compra para dar entrada no estoque e lançar a conta a pagar."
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
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}

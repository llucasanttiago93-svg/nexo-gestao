import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";

import { SupplierMobileList } from "@/features/suppliers/components/SupplierMobileList";
import { SupplierTable } from "@/features/suppliers/components/SupplierTable";
import { getErrorMessage } from "@/utils/errors";

import type {
  Supplier,
  SuppliersResult,
} from "@/features/suppliers/suppliers.types";

interface SuppliersListContentProps {
  data: SuppliersResult | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  hasSearch: boolean;
  onPageChange: (page: number) => void;
  onEdit: (supplier: Supplier) => void;
  onDelete: (supplier: Supplier) => void;
}

/** Corpo da listagem: carregando, erro, vazio ou tabela + paginação. */
export function SuppliersListContent({
  data,
  isLoading,
  isError,
  error,
  hasSearch,
  onPageChange,
  onEdit,
  onDelete,
}: SuppliersListContentProps) {
  const suppliers = data?.suppliers ?? [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-16 animate-pulse rounded-xl bg-gray-100" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4">
        <p className="text-sm font-medium text-red-700">
          Não foi possível carregar os fornecedores.
        </p>
        <p className="mt-1 text-sm text-red-600">{getErrorMessage(error)}</p>
      </div>
    );
  }

  if (suppliers.length === 0) {
    return (
      <EmptyState
        title={hasSearch ? "Nenhum fornecedor encontrado" : "Nenhum fornecedor cadastrado"}
        description={
          hasSearch
            ? "Tente alterar os termos da busca."
            : "Cadastre seu primeiro fornecedor para começar."
        }
      />
    );
  }

  return (
    <>
      <SupplierTable suppliers={suppliers} onEdit={onEdit} onDelete={onDelete} />
      <SupplierMobileList suppliers={suppliers} onEdit={onEdit} onDelete={onDelete} />

      {data && data.totalPages > 1 && (
        <Pagination
          itemLabel="fornecedores"
          page={data.page}
          totalPages={data.totalPages}
          totalItems={data.total}
          pageSize={data.pageSize}
          onPageChange={onPageChange}
        />
      )}
    </>
  );
}

import { ErrorPanel } from "@/components/ui/ErrorPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { Pagination } from "@/components/ui/Pagination";

import { CustomerMobileList } from "@/features/customers/components/CustomerMobileList";
import { CustomerTable } from "@/features/customers/components/CustomerTable";
import type {
  Customer,
  CustomersResult,
} from "@/features/customers/customers.types";

interface CustomersListContentProps {
  data: CustomersResult | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  hasSearch: boolean;
  onPageChange: (page: number) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
  onRetry?: () => void;
}

/** Corpo da listagem: carregando, erro, vazio ou tabela + paginação. */
export function CustomersListContent({
  data,
  isLoading,
  isError,
  error,
  hasSearch,
  onPageChange,
  onEdit,
  onDelete,
  onRetry,
}: CustomersListContentProps) {
  const customers = data?.customers ?? [];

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
      <ErrorPanel title="Não foi possível carregar os clientes" error={error} onRetry={onRetry} />
    );
  }

  if (customers.length === 0) {
    return (
      <EmptyState
        title={hasSearch ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
        description={
          hasSearch
            ? "Tente alterar os termos da busca."
            : "Cadastre seu primeiro cliente para começar."
        }
      />
    );
  }

  return (
    <>
      <CustomerTable customers={customers} onEdit={onEdit} onDelete={onDelete} />
      <CustomerMobileList customers={customers} onEdit={onEdit} onDelete={onDelete} />

      {data && data.totalPages > 1 && (
        <Pagination
          itemLabel="clientes"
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

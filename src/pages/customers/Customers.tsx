import { Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { CustomerSheetActions } from "@/features/customers/components/CustomerSheetActions";
import { CustomerFilters } from "@/features/customers/components/CustomerFilters";
import { CustomersListContent } from "@/features/customers/components/CustomersListContent";
import { DeleteCustomerModal } from "@/features/customers/components/DeleteCustomerModal";
import { useCustomerDeletion } from "@/features/customers/hooks/useCustomerDeletion";
import { useCustomersList } from "@/features/customers/hooks/useCustomersList";

import type { Customer } from "@/features/customers/customers.types";
import { Can } from "@/features/permissions/components/Can";

export function Customers() {
  const navigate = useNavigate();
  const list = useCustomersList();
  const deletion = useCustomerDeletion();

  function handleEdit(customer: Customer) {
    navigate(`/customers/${customer.id}/edit`);
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Clientes
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Quem compra de você: contato, endereço e CPF/CNPJ para pedidos e notas fiscais.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
          <CustomerSheetActions />
          <Can permission="customers.create">
            <Link
              to="/customers/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Novo cliente
            </Link>
          </Can>
          </div>
        </div>

        <CustomerFilters search={list.search} onSearchChange={list.setSearch} />

        <CustomersListContent
          data={list.query.data}
          isLoading={list.query.isLoading}
          isError={list.query.isError}
          error={list.query.error}
          onRetry={() => void list.query.refetch()}
          hasSearch={Boolean(list.debouncedSearch)}
          onPageChange={list.setPage}
          onEdit={handleEdit}
          onDelete={deletion.request}
        />
      </div>

      <DeleteCustomerModal
        customer={deletion.customer}
        isDeleting={deletion.isDeleting}
        error={deletion.errorMessage}
        onConfirm={deletion.confirm}
        onCancel={deletion.cancel}
      />
    </>
  );
}

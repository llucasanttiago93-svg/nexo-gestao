import { Plus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { SupplierFilters } from "@/features/suppliers/components/SupplierFilters";
import { SuppliersListContent } from "@/features/suppliers/components/SuppliersListContent";
import { DeleteSupplierModal } from "@/features/suppliers/components/DeleteSupplierModal";
import { useSupplierDeletion } from "@/features/suppliers/hooks/useSupplierDeletion";
import { useSuppliersList } from "@/features/suppliers/hooks/useSuppliersList";

import type { Supplier } from "@/features/suppliers/suppliers.types";
import { Can } from "@/features/permissions/components/Can";

export function Suppliers() {
  const navigate = useNavigate();
  const list = useSuppliersList();
  const deletion = useSupplierDeletion();

  function handleEdit(supplier: Supplier) {
    navigate(`/suppliers/${supplier.id}/edit`);
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              Fornecedores
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              De quem você compra mercadoria. Usado nas compras e no "O que comprar".
            </p>
          </div>

          <Can permission="purchases.create">
            <Link
              to="/suppliers/new"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition hover:bg-gray-800"
            >
              <Plus className="h-4 w-4" />
              Novo fornecedor
            </Link>
          </Can>
        </div>

        <SupplierFilters search={list.search} onSearchChange={list.setSearch} />

        <SuppliersListContent
          data={list.query.data}
          isLoading={list.query.isLoading}
          isError={list.query.isError}
          error={list.query.error}
          hasSearch={Boolean(list.debouncedSearch)}
          onPageChange={list.setPage}
          onEdit={handleEdit}
          onDelete={deletion.request}
        />
      </div>

      <DeleteSupplierModal
        supplier={deletion.supplier}
        isDeleting={deletion.isDeleting}
        error={deletion.errorMessage}
        onConfirm={deletion.confirm}
        onCancel={deletion.cancel}
      />
    </>
  );
}

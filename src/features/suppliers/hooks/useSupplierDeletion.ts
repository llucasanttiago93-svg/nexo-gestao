import { useState } from "react";

import { useDeleteSupplierMutation } from "@/features/suppliers/hooks/suppliers.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { Supplier } from "@/features/suppliers/suppliers.types";

/** Controla o modal de exclusão: qual fornecedor, confirmar, cancelar e erro. */
export function useSupplierDeletion() {
  const mutation = useDeleteSupplierMutation();
  const [supplier, setSupplier] = useState<Supplier | null>(null);

  function request(target: Supplier) {
    mutation.reset();
    setSupplier(target);
  }

  function cancel() {
    if (mutation.isPending) {
      return;
    }

    mutation.reset();
    setSupplier(null);
  }

  function confirm() {
    if (!supplier) {
      return;
    }

    mutation.mutate(supplier.id, {
      onSuccess: () => {
        setSupplier(null);
        mutation.reset();
      },
    });
  }

  return {
    supplier,
    request,
    cancel,
    confirm,
    isDeleting: mutation.isPending,
    errorMessage: mutation.isError
      ? getErrorMessage(mutation.error, "Não foi possível excluir o fornecedor.")
      : null,
  };
}

import { useState } from "react";

import { useDeleteCustomerMutation } from "@/features/customers/hooks/customers.mutations";
import { getErrorMessage } from "@/utils/errors";

import type { Customer } from "@/features/customers/customers.types";

/** Controla o modal de exclusão: qual cliente, confirmar, cancelar e erro. */
export function useCustomerDeletion() {
  const mutation = useDeleteCustomerMutation();
  const [customer, setCustomer] = useState<Customer | null>(null);

  function request(target: Customer) {
    mutation.reset();
    setCustomer(target);
  }

  function cancel() {
    if (mutation.isPending) {
      return;
    }

    mutation.reset();
    setCustomer(null);
  }

  function confirm() {
    if (!customer) {
      return;
    }

    mutation.mutate(customer.id, {
      onSuccess: () => {
        setCustomer(null);
        mutation.reset();
      },
    });
  }

  return {
    customer,
    request,
    cancel,
    confirm,
    isDeleting: mutation.isPending,
    errorMessage: mutation.isError
      ? getErrorMessage(mutation.error, "Não foi possível excluir o cliente.")
      : null,
  };
}

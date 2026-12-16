import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { toCustomerInput } from "@/features/customers/components/customer-form/customer-form.fields";
import { useUpdateCustomerMutation } from "@/features/customers/hooks/customers.mutations";
import { useCustomerQuery } from "@/features/customers/hooks/customers.queries";
import { getErrorMessage } from "@/utils/errors";

import type { CustomerInput } from "@/features/customers/customers.types";

/** "Alterar cadastro" do cliente escolhido sem sair do caixa (telefone, documento, endereço). */
export function usePosCustomerEdit(customerId: string) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const query = useCustomerQuery(open && customerId ? customerId : undefined);
  const mutation = useUpdateCustomerMutation();
  const initialValues = useMemo(() => (query.data ? toCustomerInput(query.data) : undefined), [query.data]);

  return {
    open,
    show: () => {
      mutation.reset();
      setOpen(true);
    },
    close: () => setOpen(false),
    isLoading: query.isLoading,
    loadError: query.isError,
    initialValues,
    save: (input: CustomerInput) =>
      mutation.mutate({ customerId, input }, {
        onSuccess: async () => {
          // A lista de clientes do caixa vem dos dados do pedido.
          await queryClient.invalidateQueries({ queryKey: ["orders"] });
          setOpen(false);
        },
      }),
    isSaving: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível salvar o cadastro.") : null,
  };
}

export type PosCustomerEdit = ReturnType<typeof usePosCustomerEdit>;

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { EMPTY_CUSTOMER } from "@/features/customers/components/customer-form/customer-form.fields";
import { useCreateCustomerMutation } from "@/features/customers/hooks/customers.mutations";
import { getErrorMessage } from "@/utils/errors";

/** Cadastro rápido de cliente sem sair do caixa (nome, telefone e CPF). Já deixa o cliente escolhido. */
export function usePosQuickCustomer(onCreated: (id: string) => void) {
  const queryClient = useQueryClient();
  const mutation = useCreateCustomerMutation();
  const [open, setOpen] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  function save(fields: { name: string; phone: string; document: string }) {
    if (fields.name.trim().length < 2) {
      setProblem("Informe o nome do cliente.");
      return;
    }
    setProblem(null);
    mutation.mutate(
      { ...EMPTY_CUSTOMER, name: fields.name.trim(), phone: fields.phone.trim(), document: fields.document.trim() },
      {
        onSuccess: async (customer) => {
          // A lista de clientes do caixa vem dos dados do pedido.
          await queryClient.invalidateQueries({ queryKey: ["orders"] });
          onCreated(customer.id);
          setOpen(false);
        },
      },
    );
  }

  return {
    open,
    show: () => {
      setProblem(null);
      mutation.reset();
      setOpen(true);
    },
    close: () => setOpen(false),
    save,
    isSaving: mutation.isPending,
    error: problem ?? (mutation.error ? getErrorMessage(mutation.error, "Não foi possível cadastrar o cliente.") : null),
  };
}

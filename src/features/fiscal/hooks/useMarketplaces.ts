import { useState } from "react";

import { useAddMarketplaceMutation, useRemoveMarketplaceMutation } from "@/features/fiscal/hooks/fiscal.mutations";
import { getErrorMessage } from "@/utils/errors";

const EMPTY = { name: "", cnpj: "", sellerId: "" };

/** Cadastro dos marketplaces: formulário de inclusão e remoção. */
export function useMarketplaces() {
  const [form, setForm] = useState(EMPTY);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const add = useAddMarketplaceMutation();
  const remove = useRemoveMarketplaceMutation();

  const setField = (field: keyof typeof EMPTY, value: string) => setForm((current) => ({ ...current, [field]: value }));

  const submit = () => {
    setMessage(null);
    add
      .mutateAsync(form)
      .then(() => {
        setForm(EMPTY);
        setMessage({ text: "Marketplace cadastrado.", ok: true });
      })
      .catch((error: unknown) => setMessage({ text: getErrorMessage(error), ok: false }));
  };

  const removeOne = (id: string) => {
    setMessage(null);
    remove.mutateAsync(id).catch((error: unknown) => setMessage({ text: getErrorMessage(error), ok: false }));
  };

  return { form, setField, submit, removeOne, message, isAdding: add.isPending, isRemoving: remove.isPending };
}

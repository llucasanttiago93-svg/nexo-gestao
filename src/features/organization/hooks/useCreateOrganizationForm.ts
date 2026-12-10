import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { useCreateOrganizationMutation } from "@/features/organization/hooks/organization.mutations";
import { getErrorMessage } from "@/utils/errors";

/** Estado e envio do formulário "Criar minha empresa". */
export function useCreateOrganizationForm() {
  const navigate = useNavigate();
  const mutation = useCreateOrganizationMutation();
  const [name, setName] = useState("");
  const [document, setDocument] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    await mutation.mutateAsync({ name, document });
    navigate("/dashboard", { replace: true });
  }

  return {
    name,
    setName,
    document,
    setDocument,
    isSubmitting: mutation.isPending,
    error: mutation.error ? getErrorMessage(mutation.error, "Não foi possível criar a empresa.") : null,
    handleSubmit: (event: FormEvent) => handleSubmit(event).catch(() => undefined),
  };
}

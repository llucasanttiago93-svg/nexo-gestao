import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { FormPageHeader } from "@/components/ui/FormPageHeader";

import { SupplierForm } from "@/features/suppliers/components/supplier-form/SupplierForm";
import { useCreateSupplierMutation } from "@/features/suppliers/hooks/suppliers.mutations";

import type { SupplierInput } from "@/features/suppliers/suppliers.types";

export function SupplierCreate() {
  const navigate = useNavigate();
  const createSupplierMutation = useCreateSupplierMutation();

  const goBack = () => navigate("/suppliers");

  function handleSubmit(data: SupplierInput) {
    createSupplierMutation.mutate(data, { onSuccess: goBack });
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <FormPageHeader
        backLabel="Voltar para fornecedores"
        onBack={goBack}
        icon={UserPlus}
        iconClassName="bg-orange-50 text-orange-600"
        title="Novo fornecedor"
        description="Cadastre um novo fornecedor na sua base."
      />

      {createSupplierMutation.isError && (
        <ErrorAlert
          title="Não foi possível cadastrar o fornecedor."
          error={createSupplierMutation.error}
        />
      )}

      <SupplierForm
        onSubmit={handleSubmit}
        onCancel={goBack}
        isSubmitting={createSupplierMutation.isPending}
        submitLabel="Cadastrar fornecedor"
      />
    </div>
  );
}

import { useMemo } from "react";
import { UserRoundPen } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { FormPageHeader } from "@/components/ui/FormPageHeader";

import { Can } from "@/features/permissions/components/Can";
import { SupplierPurchasesCard } from "@/features/purchases/components/supplier-history/SupplierPurchasesCard";
import { toSupplierInput } from "@/features/suppliers/components/supplier-form/supplier-form.fields";
import { SupplierForm } from "@/features/suppliers/components/supplier-form/SupplierForm";
import {
  SupplierEditError,
  SupplierEditLoading,
} from "@/features/suppliers/components/SupplierEditState";
import { useUpdateSupplierMutation } from "@/features/suppliers/hooks/suppliers.mutations";
import { useSupplierQuery } from "@/features/suppliers/hooks/suppliers.queries";

import type { SupplierInput } from "@/features/suppliers/suppliers.types";

export function SupplierEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: supplier, isLoading, isError, error } = useSupplierQuery(id);
  const updateSupplierMutation = useUpdateSupplierMutation();

  const initialValues = useMemo(
    () => (supplier ? toSupplierInput(supplier) : undefined),
    [supplier],
  );

  const goBack = () => navigate("/suppliers");

  function handleSubmit(data: SupplierInput) {
    if (!id) {
      return;
    }

    updateSupplierMutation.mutate(
      { supplierId: id, input: data },
      { onSuccess: goBack },
    );
  }

  if (isLoading) {
    return <SupplierEditLoading />;
  }

  if (isError || !supplier) {
    return <SupplierEditError error={error} onBack={goBack} />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <FormPageHeader
        backLabel="Voltar para fornecedores"
        onBack={goBack}
        icon={UserRoundPen}
        iconClassName="bg-orange-50 text-orange-600"
        title="Editar fornecedor"
        description={`Dados de ${supplier.name} e as compras feitas com ele.`}
      />

      {updateSupplierMutation.isError && (
        <ErrorAlert
          title="Não foi possível atualizar o fornecedor."
          error={updateSupplierMutation.error}
        />
      )}

      <SupplierForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={goBack}
        isSubmitting={updateSupplierMutation.isPending}
        submitLabel="Salvar alterações"
      />

      <Can permission="purchases.view">
        <SupplierPurchasesCard supplierId={supplier.id} />
      </Can>
    </div>
  );
}

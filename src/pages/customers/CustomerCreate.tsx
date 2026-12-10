import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { FormPageHeader } from "@/components/ui/FormPageHeader";

import { CustomerForm } from "@/features/customers/components/customer-form/CustomerForm";
import { useCreateCustomerMutation } from "@/features/customers/hooks/customers.mutations";

import type { CustomerInput } from "@/features/customers/customers.types";

export function CustomerCreate() {
  const navigate = useNavigate();
  const createCustomerMutation = useCreateCustomerMutation();

  const goBack = () => navigate("/customers");

  function handleSubmit(data: CustomerInput) {
    createCustomerMutation.mutate(data, { onSuccess: goBack });
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <FormPageHeader
        backLabel="Voltar para clientes"
        onBack={goBack}
        icon={UserPlus}
        iconClassName="bg-orange-50 text-orange-600"
        title="Novo cliente"
        description="Cadastre um novo cliente na sua base."
      />

      {createCustomerMutation.isError && (
        <ErrorAlert
          title="Não foi possível cadastrar o cliente."
          error={createCustomerMutation.error}
        />
      )}

      <CustomerForm
        onSubmit={handleSubmit}
        onCancel={goBack}
        isSubmitting={createCustomerMutation.isPending}
        submitLabel="Cadastrar cliente"
      />
    </div>
  );
}

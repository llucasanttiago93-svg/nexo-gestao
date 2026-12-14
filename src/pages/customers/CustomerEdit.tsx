import { useMemo } from "react";
import { UserRoundPen } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";

import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { FormPageHeader } from "@/components/ui/FormPageHeader";

import { toCustomerInput } from "@/features/customers/components/customer-form/customer-form.fields";
import { CustomerForm } from "@/features/customers/components/customer-form/CustomerForm";
import {
  CustomerEditError,
  CustomerEditLoading,
} from "@/features/customers/components/CustomerEditState";
import { useUpdateCustomerMutation } from "@/features/customers/hooks/customers.mutations";
import { useCustomerQuery } from "@/features/customers/hooks/customers.queries";
import { CustomerCreditCard } from "@/features/finance/components/credit/CustomerCreditCard";
import { CustomerHistoryCard } from "@/features/orders/components/customer-history/CustomerHistoryCard";
import { usePermissions } from "@/features/permissions/hooks/usePermissions";

import type { CustomerInput } from "@/features/customers/customers.types";

export function CustomerEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { data: customer, isLoading, isError, error, refetch } = useCustomerQuery(id);
  const updateCustomerMutation = useUpdateCustomerMutation();
  const { can } = usePermissions();

  const initialValues = useMemo(
    () => (customer ? toCustomerInput(customer) : undefined),
    [customer],
  );

  const goBack = () => navigate("/customers");

  function handleSubmit(data: CustomerInput) {
    if (!id) {
      return;
    }

    updateCustomerMutation.mutate(
      { customerId: id, input: data },
      { onSuccess: goBack },
    );
  }

  if (isLoading) {
    return <CustomerEditLoading />;
  }

  if (isError || !customer) {
    return <CustomerEditError error={error} onBack={goBack} onRetry={() => void refetch()} />;
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <FormPageHeader
        backLabel="Voltar para clientes"
        onBack={goBack}
        icon={UserRoundPen}
        iconClassName="bg-orange-50 text-orange-600"
        title="Editar cliente"
        description={`Dados de ${customer.name}, o que ele comprou, o que deve e o crédito.`}
      />

      {can("orders.view") && <CustomerHistoryCard customerId={customer.id} showBalance={false} />}

      {can("finance.view") && <CustomerCreditCard customerId={customer.id} customerName={customer.name} />}

      {updateCustomerMutation.isError && (
        <ErrorAlert
          title="Não foi possível atualizar o cliente."
          error={updateCustomerMutation.error}
        />
      )}

      <CustomerForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        onCancel={goBack}
        isSubmitting={updateCustomerMutation.isPending}
        submitLabel="Salvar alterações"
      />
    </div>
  );
}

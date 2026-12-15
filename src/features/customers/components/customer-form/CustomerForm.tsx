import { FormActions } from "@/components/ui/FormActions";
import { FormSection } from "@/components/ui/FormSection";

import {
  ADDRESS_FIELDS,
  MAIN_FIELDS,
} from "@/features/customers/components/customer-form/customer-form.fields";
import { CustomerFieldsGrid } from "@/features/customers/components/customer-form/CustomerFieldsGrid";
import { CustomerCreditSection } from "@/features/customers/components/customer-form/CustomerCreditSection";
import { CustomerFiscalSection } from "@/features/customers/components/customer-form/CustomerFiscalSection";
import { useCustomerForm } from "@/features/customers/hooks/useCustomerForm";

import type { CustomerInput } from "@/features/customers/customers.types";

interface CustomerFormProps {
  initialValues?: CustomerInput;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit: (data: CustomerInput) => void;
  onCancel: () => void;
  /** Edição: só deixa salvar quando algum campo mudou. */
  requireChanges?: boolean;
}

export function CustomerForm({
  initialValues,
  isSubmitting = false,
  submitLabel = "Salvar cliente",
  onSubmit,
  onCancel,
  requireChanges = false,
}: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useCustomerForm(initialValues);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <FormSection
        title="Dados principais"
        description="Informações básicas para identificar o cliente."
      >
        <CustomerFieldsGrid
          fields={MAIN_FIELDS}
          register={register}
          errors={errors}
          className="md:grid-cols-2"
        />
      </FormSection>

      <FormSection
        title="Endereço"
        description="Endereço de entrega ou localização do cliente."
      >
        <CustomerFieldsGrid
          fields={ADDRESS_FIELDS}
          register={register}
          errors={errors}
          className="sm:grid-cols-2 lg:grid-cols-4"
        />
      </FormSection>

      <CustomerFiscalSection register={register} errors={errors} ieStatus={watch("ieStatus")} />

      <CustomerCreditSection register={register} errors={errors} />

      <FormSection
        title="Observações"
        description="Informações adicionais sobre o cliente."
      >
        <textarea
          id="notes"
          {...register("notes")}
          rows={5}
          aria-label="Observações"
            placeholder="Digite alguma observação..."
          className="w-full resize-y rounded-lg border border-[var(--color-border)] bg-white px-3 py-3 text-sm outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
        />
      </FormSection>

      <FormActions
        hasChanges={!requireChanges || isDirty}
        submitLabel={submitLabel}
        isSubmitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}

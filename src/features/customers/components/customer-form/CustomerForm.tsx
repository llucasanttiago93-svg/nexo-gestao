import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormActions } from "@/components/ui/FormActions";
import { FormSection } from "@/components/ui/FormSection";

import {
  ADDRESS_FIELDS,
  EMPTY_CUSTOMER,
  MAIN_FIELDS,
} from "@/features/customers/components/customer-form/customer-form.fields";
import { CustomerFieldsGrid } from "@/features/customers/components/customer-form/CustomerFieldsGrid";
import { customerSchema } from "@/features/customers/customers.schema";

import type { CustomerInput } from "@/features/customers/customers.types";

interface CustomerFormProps {
  initialValues?: CustomerInput;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit: (data: CustomerInput) => void;
  onCancel: () => void;
}

export function CustomerForm({
  initialValues,
  isSubmitting = false,
  submitLabel = "Salvar cliente",
  onSubmit,
  onCancel,
}: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerInput>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialValues ?? EMPTY_CUSTOMER,
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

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

      <FormSection
        title="Observações"
        description="Informações adicionais sobre o cliente."
      >
        <textarea
          id="notes"
          {...register("notes")}
          rows={5}
          placeholder="Digite alguma observação..."
          className="w-full resize-y rounded-lg border border-[var(--color-border)] bg-white px-3 py-3 text-sm outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10"
        />
      </FormSection>

      <FormActions
        submitLabel={submitLabel}
        isSubmitting={isSubmitting}
        onCancel={onCancel}
      />
    </form>
  );
}

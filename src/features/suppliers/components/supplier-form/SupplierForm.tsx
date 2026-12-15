import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { FormActions } from "@/components/ui/FormActions";
import { FormSection } from "@/components/ui/FormSection";

import {
  ADDRESS_FIELDS,
  EMPTY_CUSTOMER,
  MAIN_FIELDS,
} from "@/features/suppliers/components/supplier-form/supplier-form.fields";
import { SupplierFieldsGrid } from "@/features/suppliers/components/supplier-form/SupplierFieldsGrid";
import { supplierSchema } from "@/features/suppliers/suppliers.schema";

import type { SupplierInput } from "@/features/suppliers/suppliers.types";

interface SupplierFormProps {
  initialValues?: SupplierInput;
  isSubmitting?: boolean;
  submitLabel?: string;
  onSubmit: (data: SupplierInput) => void;
  onCancel: () => void;
  /** Edição: só deixa salvar quando algum campo mudou. */
  requireChanges?: boolean;
}

export function SupplierForm({
  initialValues,
  isSubmitting = false,
  submitLabel = "Salvar fornecedor",
  onSubmit,
  onCancel,
  requireChanges = false,
}: SupplierFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<SupplierInput>({
    resolver: zodResolver(supplierSchema),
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
        description="Informações básicas para identificar o fornecedor."
      >
        <SupplierFieldsGrid
          fields={MAIN_FIELDS}
          register={register}
          errors={errors}
          className="md:grid-cols-2"
        />
      </FormSection>

      <FormSection
        title="Endereço"
        description="Endereço de entrega ou localização do fornecedor."
      >
        <SupplierFieldsGrid
          fields={ADDRESS_FIELDS}
          register={register}
          errors={errors}
          className="sm:grid-cols-2 lg:grid-cols-4"
        />
      </FormSection>

      <FormSection
        title="Observações"
        description="Informações adicionais sobre o fornecedor."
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

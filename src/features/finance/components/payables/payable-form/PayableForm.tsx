import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";

import {
  PAYABLE_FORM_DEFAULTS,
  toCreatePayableInput,
} from "@/features/finance/components/payables/payable-form/payable-form.fields";
import { PayableFormFields } from "@/features/finance/components/payables/payable-form/PayableFormFields";
import { payableFormSchema, type PayableFormValues } from "@/features/finance/finance.schema";

import type { CreatePayableInput } from "@/features/finance/finance.inputs";
import type { FinanceCategory } from "@/features/finance/finance.types";

interface PayableFormProps {
  categories: FinanceCategory[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (data: CreatePayableInput) => void;
}

export function PayableForm({ categories, isSubmitting = false, onClose, onSubmit }: PayableFormProps) {
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<PayableFormValues>({
    resolver: zodResolver(payableFormSchema),
    defaultValues: PAYABLE_FORM_DEFAULTS,
  });
  const mode = useWatch({ control, name: "mode" });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Financeiro</p>
            <h2 className="mt-1 text-xl font-semibold text-slate-900">Nova conta a pagar</h2>
            <p className="mt-1 text-sm text-slate-500">
              Uma despesa (à vista ou parcelada) ou uma conta fixa que se repete todo mês.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
            aria-label="Fechar"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit((values) => onSubmit(toCreatePayableInput(values)))}
          className="space-y-5 px-6 py-6"
        >
          <PayableFormFields
            register={register}
            errors={errors}
            categories={categories}
            mode={mode}
            onModeChange={(mode) => {
              setValue("mode", mode);
              setValue("installments", mode === "recurring" ? "12" : "1");
            }}
          />

          <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? "Salvando..." : "Cadastrar conta"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

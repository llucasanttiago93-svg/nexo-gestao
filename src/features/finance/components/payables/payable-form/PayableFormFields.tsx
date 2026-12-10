import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { PayableFormField } from "@/features/finance/components/payables/payable-form/PayableFormField";
import {
  getExpenseCategories,
  INSTALLMENT_OPTIONS,
  PAYABLE_INPUT_CLASS,
} from "@/features/finance/components/payables/payable-form/payable-form.fields";

import type { PayableFormValues } from "@/features/finance/finance.schema";
import type { FinanceCategory } from "@/features/finance/finance.types";

interface PayableFormFieldsProps {
  register: UseFormRegister<PayableFormValues>;
  errors: FieldErrors<PayableFormValues>;
  categories: FinanceCategory[];
}

export function PayableFormFields({ register, errors, categories }: PayableFormFieldsProps) {
  return (
    <>
      <PayableFormField label="Descrição" error={errors.description?.message}>
        <input
          type="text"
          placeholder="Ex.: Compra de mercadorias"
          {...register("description")}
          className={PAYABLE_INPUT_CLASS}
        />
      </PayableFormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <PayableFormField label="Valor total" error={errors.amount?.message}>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0,00"
            {...register("amount")}
            className={PAYABLE_INPUT_CLASS}
          />
        </PayableFormField>

        <PayableFormField label="Número de parcelas" error={errors.installments?.message}>
          <select {...register("installments")} className={PAYABLE_INPUT_CLASS}>
            {INSTALLMENT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </PayableFormField>
      </div>

      <PayableFormField
        label="Vencimento da 1ª parcela"
        error={errors.dueDate?.message}
        hint="As próximas parcelas serão geradas automaticamente mês a mês."
      >
        <input type="date" {...register("dueDate")} className={PAYABLE_INPUT_CLASS} />
      </PayableFormField>

      <PayableFormField label="Categoria">
        <select {...register("categoryId")} className={PAYABLE_INPUT_CLASS}>
          <option value="">Sem categoria</option>
          {getExpenseCategories(categories).map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </PayableFormField>

      <PayableFormField label="Observações">
        <textarea
          rows={3}
          placeholder="Observações opcionais..."
          {...register("notes")}
          className="w-full resize-none rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </PayableFormField>
    </>
  );
}

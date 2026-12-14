import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { PayableFormField } from "@/features/finance/components/payables/payable-form/PayableFormField";
import {
  getExpenseCategories,
  INSTALLMENT_OPTIONS,
  PAYABLE_INPUT_CLASS,
  RECURRING_MONTH_OPTIONS,
} from "@/features/finance/components/payables/payable-form/payable-form.fields";

import type { PayableMode } from "@/features/finance/finance.rules";
import type { PayableFormValues } from "@/features/finance/finance.schema";
import type { FinanceCategory } from "@/features/finance/finance.types";

interface PayableFormFieldsProps {
  register: UseFormRegister<PayableFormValues>;
  errors: FieldErrors<PayableFormValues>;
  categories: FinanceCategory[];
  mode: PayableMode;
  onModeChange: (mode: PayableMode) => void;
}

const MODES: { value: PayableMode; title: string; text: string }[] = [
  { value: "installments", title: "Conta normal", text: "Paga uma vez ou parcelada (o valor é dividido)." },
  { value: "recurring", title: "Conta fixa todo mês", text: "Aluguel, internet, salário: o mesmo valor se repete." },
];

function ModeChoice({ mode, onModeChange }: Pick<PayableFormFieldsProps, "mode" | "onModeChange">) {
  return (
    <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de conta">
      {MODES.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={mode === option.value}
          onClick={() => onModeChange(option.value)}
          className={`rounded-lg border p-3 text-left text-sm transition ${mode === option.value ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 hover:bg-slate-50"}`}
        >
          <span className="block font-semibold text-slate-900">{option.title}</span>
          <span className="block text-xs text-slate-500">{option.text}</span>
        </button>
      ))}
    </div>
  );
}

export function PayableFormFields({ register, errors, categories, mode, onModeChange }: PayableFormFieldsProps) {
  const recurring = mode === "recurring";

  return (
    <>
      <ModeChoice mode={mode} onModeChange={onModeChange} />

      <PayableFormField label="Descrição" error={errors.description?.message}>
        <input
          type="text"
          placeholder={recurring ? "Ex.: Aluguel da loja" : "Ex.: Compra de mercadorias"}
          {...register("description")}
          className={PAYABLE_INPUT_CLASS}
        />
      </PayableFormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <PayableFormField label={recurring ? "Valor por mês" : "Valor total"} error={errors.amount?.message}>
          <input
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0,00"
            {...register("amount")}
            className={PAYABLE_INPUT_CLASS}
          />
        </PayableFormField>

        <PayableFormField label={recurring ? "Lançar quantos meses" : "Número de parcelas"} error={errors.installments?.message}>
          <select {...register("installments")} className={PAYABLE_INPUT_CLASS}>
            {(recurring ? RECURRING_MONTH_OPTIONS : INSTALLMENT_OPTIONS).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </PayableFormField>
      </div>

      <PayableFormField
        label={recurring ? "Vencimento do primeiro mês" : "Vencimento da 1ª parcela"}
        error={errors.dueDate?.message}
        hint={recurring ? "Os outros meses vencem no mesmo dia, mês a mês." : "As próximas parcelas serão geradas automaticamente mês a mês."}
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

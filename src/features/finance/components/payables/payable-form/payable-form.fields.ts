import { buildPayablePlan } from "@/features/finance/finance.rules";

import type { CreatePayableInput } from "@/features/finance/finance.inputs";
import type { PayableFormValues } from "@/features/finance/finance.schema";
import type { FinanceCategory } from "@/features/finance/finance.types";

export const PAYABLE_FORM_DEFAULTS: PayableFormValues = {
  mode: "installments",
  description: "",
  amount: "",
  installments: "1",
  dueDate: "",
  categoryId: "",
  notes: "",
};

export const INSTALLMENT_OPTIONS = [
  { value: "1", label: "1x — à vista" },
  ...["2", "3", "4", "5", "6", "8", "10", "12", "18", "24", "36", "48", "60", "120"].map((value) => ({
    value,
    label: `${value}x`,
  })),
];

/** Conta fixa: por quantos meses lançar de uma vez. */
export const RECURRING_MONTH_OPTIONS = ["3", "6", "12", "24", "36"].map((value) => ({ value, label: `${value} meses` }));

export const PAYABLE_INPUT_CLASS =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/** Categorias que podem ser usadas em despesas. */
export function getExpenseCategories(categories: FinanceCategory[]): FinanceCategory[] {
  return categories.filter(
    (category) => category.isActive && (category.type === "expense" || category.type === "both"),
  );
}

export function toCreatePayableInput(values: PayableFormValues): CreatePayableInput {
  const plan = buildPayablePlan(values.mode, Number(values.amount), Number(values.installments));
  return {
    description: values.description.trim(),
    amount: plan.total,
    installments: plan.installments,
    dueDate: values.dueDate,
    categoryId: values.categoryId || null,
    notes: values.notes.trim() || null,
  };
}

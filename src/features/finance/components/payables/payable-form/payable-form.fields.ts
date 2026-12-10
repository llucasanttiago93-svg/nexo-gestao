import type { CreatePayableInput } from "@/features/finance/finance.inputs";
import type { PayableFormValues } from "@/features/finance/finance.schema";
import type { FinanceCategory } from "@/features/finance/finance.types";

export const PAYABLE_FORM_DEFAULTS: PayableFormValues = {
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

export const PAYABLE_INPUT_CLASS =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/** Categorias que podem ser usadas em despesas. */
export function getExpenseCategories(categories: FinanceCategory[]): FinanceCategory[] {
  return categories.filter(
    (category) => category.isActive && (category.type === "expense" || category.type === "both"),
  );
}

export function toCreatePayableInput(values: PayableFormValues): CreatePayableInput {
  return {
    description: values.description.trim(),
    amount: Number(values.amount),
    installments: Number(values.installments),
    dueDate: values.dueDate,
    categoryId: values.categoryId || null,
    notes: values.notes.trim() || null,
  };
}

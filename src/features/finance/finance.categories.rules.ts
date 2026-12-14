import type { FinanceCategory, FinanceCategoryType } from "@/features/finance/finance.types";

export const FINANCE_CATEGORY_TYPE_LABELS: Record<FinanceCategoryType, string> = {
  income: "Entrada (dinheiro que entra)",
  expense: "Saída (dinheiro que sai)",
  both: "Entrada e saída",
};

const normalize = (text: string) => text.trim().toLocaleLowerCase("pt-BR");

/** Nome vazio, longo demais ou repetido no mesmo tipo vira mensagem para a pessoa. */
export function validateFinanceCategory(
  name: string,
  type: FinanceCategoryType,
  existing: FinanceCategory[],
  ignoreId?: string,
): string | null {
  const clean = name.trim();
  if (clean.length < 2) return "Digite o nome da categoria (ex.: Aluguel).";
  if (clean.length > 60) return "Use um nome mais curto (até 60 letras).";
  const repeated = existing.some((category) =>
    category.id !== ignoreId && normalize(category.name) === normalize(clean)
    && (category.type === type || category.type === "both" || type === "both"));
  return repeated ? "Já existe uma categoria com esse nome." : null;
}

/** Separa as categorias para a tela: entradas e saídas ("ambos" aparece nas duas). */
export function groupFinanceCategories(categories: FinanceCategory[]) {
  return {
    income: categories.filter((category) => category.type !== "expense"),
    expense: categories.filter((category) => category.type !== "income"),
  };
}

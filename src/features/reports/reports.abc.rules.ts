export type AbcClass = "A" | "B" | "C";

/**
 * Curva ABC: do mais vendido ao menos vendido, quem soma até 80% do faturamento é A,
 * até 95% é B e o resto é C. O produto que cruza a linha fica na classe de cima.
 */
export function classifyAbc<T extends { revenue: number }>(sortedByRevenueDesc: T[]): (T & { abcClass: AbcClass })[] {
  const total = sortedByRevenueDesc.reduce((sum, item) => sum + Math.max(item.revenue, 0), 0);
  let before = 0;
  return sortedByRevenueDesc.map((item) => {
    const shareBefore = total > 0 ? before / total : 1;
    before += Math.max(item.revenue, 0);
    const abcClass: AbcClass = shareBefore < 0.8 ? "A" : shareBefore < 0.95 ? "B" : "C";
    return { ...item, abcClass };
  });
}

export const ABC_DESCRIPTIONS: Record<AbcClass, string> = {
  A: "Os que mais faturam: nunca deixe faltar.",
  B: "Vendem bem: acompanhe o estoque.",
  C: "Vendem pouco: compre com cuidado.",
};

/** Variação percentual entre dois valores; sem base anterior, conta como +100% (ou 0%). */
export function calculatePercentageChange(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }

  return ((current - previous) / previous) * 100;
}

/** Formata como "+12,5%" ou "-3%", com uma casa decimal. */
export function formatPercentage(value: number): string {
  const rounded = Math.round(value * 10) / 10;

  return `${rounded >= 0 ? "+" : ""}${rounded.toLocaleString("pt-BR")}%`;
}

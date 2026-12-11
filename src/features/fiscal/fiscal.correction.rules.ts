// Regras da carta de correção (CC-e), usadas pela tela e pelo service.

export const MIN_CORRECTION_LENGTH = 15;
export const MAX_CORRECTION_LENGTH = 1000;

/** Problema no texto da correção, ou null se estiver bom. */
export function getCorrectionProblem(text: string): string | null {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length < MIN_CORRECTION_LENGTH) return "Escreva a correção com pelo menos 15 letras.";
  if (clean.length > MAX_CORRECTION_LENGTH) return "A correção pode ter no máximo 1000 letras.";
  return null;
}

/** A carta nova substitui a anterior: começa com o texto da última para a pessoa só acrescentar. */
export function getCorrectionStartText(previous: { correction: string }[]): string {
  return previous[0]?.correction ?? "";
}

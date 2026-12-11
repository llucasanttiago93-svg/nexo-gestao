// Regras da carta de correção (CC-e). Funções puras.

export const MIN_CORRECTION = 15;
export const MAX_CORRECTION = 1000;
export const MAX_CORRECTIONS = 20;

/** Texto da correção: 15 a 1000 caracteres, sem quebras de linha (a SEFAZ não aceita). */
export function normalizeCorrection(text: string): string | null {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length < MIN_CORRECTION) return null;
  return clean.slice(0, MAX_CORRECTION);
}

/** Próxima sequência (nSeqEvento). null = já chegou ao limite de 20 cartas. */
export function nextCorrectionSequence(lastSequence: number | null): number | null {
  const next = (lastSequence ?? 0) + 1;
  return next > MAX_CORRECTIONS ? null : next;
}

/** 135 = registrada e vinculada à nota; 136 = registrada, mas não vinculada (vale igual). */
export function isCorrectionAccepted(code: string | null): boolean {
  return code === "135" || code === "136";
}

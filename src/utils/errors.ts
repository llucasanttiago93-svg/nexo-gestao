/** Frase que acompanha toda falha técnica mostrada ao usuário. */
export const SUPPORT_NOTICE = "O responsável pelo sistema já foi avisado.";

const OFFLINE_MESSAGE = "Sem conexão com a internet. Confira a sua internet e tente de novo.";
const DEFAULT_FALLBACK = "Algo deu errado";

/**
 * Falha técnica (banco fora do ar, função que não existe, erro inesperado).
 * `message` é a frase simples para o usuário; `technicalDetail` é para o responsável pelo sistema.
 */
export class SystemError extends Error {
  readonly technicalDetail: string;

  constructor(message: string, technicalDetail: string) {
    super(message);
    this.name = "SystemError";
    this.technicalDetail = technicalDetail;
  }
}

/**
 * Erro escrito para o usuário (ex.: "Já existe um produto com esse SKU."):
 * um `Error` comum, lançado pelas regras do sistema.
 */
export function isUserFacingError(error: unknown): error is Error {
  return error instanceof Error && error.name === "Error";
}

/** Falhas técnicas são registradas para o responsável; avisos de regra de negócio, não. */
export function shouldReportError(error: unknown): boolean {
  return !isUserFacingError(error);
}

function withoutFinalDot(text: string): string {
  return text.trim().replace(/[.!]+$/, "");
}

function isOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/**
 * Texto simples para mostrar na tela. Nunca mostra detalhe técnico:
 * falhas técnicas viram "<o que falhou>. O responsável pelo sistema já foi avisado."
 */
export function getErrorMessage(error: unknown, fallback = DEFAULT_FALLBACK): string {
  if (isUserFacingError(error)) return error.message;
  if (isOffline()) return OFFLINE_MESSAGE;

  const summary = error instanceof SystemError ? error.message : fallback;

  return `${withoutFinalDot(summary)}. ${SUPPORT_NOTICE}`;
}

/** Detalhe técnico para o registro de erros (nunca para a tela). */
export function getTechnicalDetail(error: unknown): string {
  if (error instanceof SystemError) return error.technicalDetail;
  if (error instanceof Error) return `${error.name}: ${error.message}\n${error.stack ?? ""}`.trim();

  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

import { getErrorMessage, getTechnicalDetail, shouldReportError } from "@/utils/errors";

/** O que é registrado para o responsável pelo sistema quando algo falha. */
export interface ErrorReport {
  /** Endereço da tela onde aconteceu (ex.: /products/new). */
  screen: string;
  /** O que a pessoa fazia (ex.: "Carregar dados: products"). */
  action: string;
  /** A frase simples que apareceu na tela. */
  message: string;
  technicalDetail: string;
  userAgent: string;
}

export type ErrorReporter = (report: ErrorReport) => Promise<void>;

/** O mesmo erro, na mesma tela, só é registrado uma vez por minuto. */
const REPEAT_WINDOW_MS = 60_000;

let reporter: ErrorReporter | null = null;
const lastSent = new Map<string, number>();

/** Define quem grava os erros (o app registra isso ao iniciar). */
export function registerErrorReporter(next: ErrorReporter | null): void {
  reporter = next;
}

export function buildErrorReport(error: unknown, action: string): ErrorReport {
  return {
    screen: window.location.pathname,
    action,
    message: getErrorMessage(error),
    technicalDetail: getTechnicalDetail(error),
    userAgent: navigator.userAgent,
  };
}

/** `true` se o erro já foi registrado há pouco (evita encher o registro com o mesmo erro). */
export function isRepeatedReport(report: ErrorReport, now = Date.now()): boolean {
  const key = `${report.screen}|${report.action}|${report.technicalDetail.slice(0, 300)}`;
  const previous = lastSent.get(key);

  if (previous !== undefined && now - previous < REPEAT_WINDOW_MS) return true;

  lastSent.set(key, now);
  return false;
}

/** Registra uma falha técnica para o responsável. Nunca lança erro nem atrapalha a tela. */
export function reportError(error: unknown, action: string): void {
  if (!reporter || !shouldReportError(error)) return;

  try {
    const report = buildErrorReport(error, action);
    if (isRepeatedReport(report)) return;
    reporter(report).catch(() => undefined);
  } catch {
    // Registrar o erro nunca pode causar outro erro na tela.
  }
}

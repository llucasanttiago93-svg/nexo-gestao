import { SystemError } from "@/utils/errors";

interface DatabaseError {
  message: string;
  code?: string;
  details?: string | null;
  hint?: string | null;
}

/** Código do Postgres para violação de chave única. */
export const UNIQUE_VIOLATION = "23505";

/** Código do erro que o banco lança quando o limite do plano é atingido (migração 021). */
export const PLAN_LIMIT_REACHED = "NXLIM";

/** Código dos avisos escritos pelas funções do banco (`RAISE EXCEPTION '...'`). */
const RAISED_BY_SYSTEM = "P0001";

/** Avisos do banco que não fazem sentido para quem usa o sistema, trocados por frases simples. */
const FRIENDLY_MESSAGES: Record<string, string> = {
  "Usuário não autenticado.": "Sua sessão terminou. Entre de novo no sistema.",
  "Usuário não possui uma organização.": "Sua conta ainda não está ligada a uma empresa.",
  "Usuário sem empresa.": "Sua conta ainda não está ligada a uma empresa.",
};

/** Junta código, mensagem e detalhes do banco num texto para o responsável pelo sistema. */
export function describeDatabaseError(error: DatabaseError): string {
  return [
    error.code ? `[${error.code}]` : null,
    error.message,
    error.details ? `Detalhes: ${error.details}` : null,
    error.hint ? `Dica: ${error.hint}` : null,
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Lança um erro quando uma consulta ao banco falha.
 * Avisos escritos pelo sistema (limite do plano, "estoque insuficiente"...) vão direto para a tela;
 * qualquer outra falha vira `SystemError`: a tela mostra só `message`, e o detalhe é registrado.
 */
export function throwIfError(error: DatabaseError | null, message: string): void {
  if (!error) return;

  if (error.code === PLAN_LIMIT_REACHED || error.code === RAISED_BY_SYSTEM) {
    throw new Error(FRIENDLY_MESSAGES[error.message] ?? error.message);
  }

  throw new SystemError(message, describeDatabaseError(error));
}

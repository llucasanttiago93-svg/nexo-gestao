interface DatabaseError {
  message: string;
  code?: string;
}

/** Lança um erro legível quando uma consulta ao banco falha. */
export function throwIfError(
  error: DatabaseError | null,
  message: string,
): void {
  if (error?.code === PLAN_LIMIT_REACHED) {
    throw new Error(error.message);
  }

  if (error) {
    throw new Error(`${message}: ${error.message}`);
  }
}

/** Código do Postgres para violação de chave única. */
export const UNIQUE_VIOLATION = "23505";

/** Código do erro que o banco lança quando o limite do plano é atingido (migração 021). */
export const PLAN_LIMIT_REACHED = "NXLIM";

interface DatabaseError {
  message: string;
  code?: string;
}

/** Lança um erro legível quando uma consulta ao banco falha. */
export function throwIfError(
  error: DatabaseError | null,
  message: string,
): void {
  if (error) {
    throw new Error(`${message}: ${error.message}`);
  }
}

/** Código do Postgres para violação de chave única. */
export const UNIQUE_VIOLATION = "23505";

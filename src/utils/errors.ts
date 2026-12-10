/** Extrai a mensagem de um erro desconhecido, com um texto padrão de reserva. */
export function getErrorMessage(
  error: unknown,
  fallback = "Ocorreu um erro inesperado.",
): string {
  return error instanceof Error ? error.message : fallback;
}

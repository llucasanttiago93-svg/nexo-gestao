/** Erro com mensagem simples para quem usa o sistema. */
export class FiscalError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "FiscalError";
  }
}

/** O provedor recusou os dados antes de enviar à SEFAZ (a nota pode ser corrigida e reenviada). */
export class ProviderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProviderValidationError";
  }
}

/** Sem resposta do provedor: não dá para saber se a nota foi autorizada. */
export class ProviderUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ProviderUnavailableError";
  }
}

export const LOGIN_FAILED =
  "O acesso ao provedor de nota fiscal não funcionou. Confira o login em Nota fiscal > Configurar.";
export const NO_CREDITS =
  "Acabaram os créditos no provedor de nota fiscal. Coloque créditos na conta do provedor e tente de novo.";

/** Converte a resposta HTTP do provedor em erro do Nexo. */
export function errorForStatus(status: number, message: string | null): Error {
  if (status === 401 || status === 403) return new FiscalError(LOGIN_FAILED, 400);
  if (status === 402) return new FiscalError(NO_CREDITS, 400);
  if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return new ProviderValidationError(message ?? "O provedor recusou os dados da nota.");
  }
  return new ProviderUnavailableError(message ?? `Provedor respondeu ${status}.`);
}

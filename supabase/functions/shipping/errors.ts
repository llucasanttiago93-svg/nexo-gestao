/** Erro com mensagem simples para quem usa o sistema. */
export class ShippingError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
    this.name = "ShippingError";
  }
}

/** A transportadora não respondeu (fora do ar ou demorou demais). */
export class CarrierUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CarrierUnavailableError";
  }
}

export const LOGIN_FAILED =
  "Os Correios não aceitaram o acesso. Confira o usuário, o código de acesso e o cartão de postagem em Configurações › Envio e etiquetas.";
export const NOT_ALLOWED =
  "Seu contrato com os Correios não libera esta função pela internet. Peça ao seu consultor dos Correios para liberar a API (pré-postagem, preço, prazo e rastro).";
export const UNAVAILABLE = "Os Correios não responderam agora. Tente de novo em alguns minutos.";

/** Converte a resposta HTTP da transportadora em erro do Nexo. */
export function errorForStatus(status: number, message: string | null): Error {
  if (status === 401) return new ShippingError(LOGIN_FAILED);
  if (status === 403) return new ShippingError(NOT_ALLOWED);
  if (status >= 400 && status < 500 && status !== 408 && status !== 429) {
    return new ShippingError(message ? `Os Correios recusaram: ${message}` : "Os Correios recusaram os dados do envio. Confira o endereço e a caixa.");
  }
  return new CarrierUnavailableError(message ?? `Transportadora respondeu ${status}.`);
}

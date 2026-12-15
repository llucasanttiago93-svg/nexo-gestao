// Correios com contrato (API "CWS": api.correios.com.br).
// Acesso: usuário do Meu Correios + código de acesso à API (gerado em cws.correios.com.br) + cartão de postagem.

import { ShippingError } from "../errors.ts";
import { requestJson, requestWithStatus } from "../http.ts";
import { buildPrePostagem, onlyDigits, parseBrazilianNumber, readCorreiosError, readLastEvent } from "./correios.mapper.ts";

import type { CarrierEnvironment, CorreiosSecret, ShippingProvider } from "../provider.types.ts";

type Json = Record<string, unknown>;

const BASE_URL: Record<CarrierEnvironment, string> = {
  production: "https://api.correios.com.br",
  homologation: "https://apihom.correios.com.br",
};

interface TokenResponse {
  token?: string;
  cartaoPostagem?: { contrato?: string | number; dr?: string | number };
}

const THERMAL_LAYOUT = "LINEAR_100_150";

const wait =(ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const text = (value: unknown) => (value === undefined || value === null || value === "" ? null : String(value));

export function createCorreiosProvider(secret: CorreiosSecret, environment: CarrierEnvironment): ShippingProvider {
  const base = BASE_URL[environment];
  let session: Promise<TokenResponse> | null = null;

  /** Token do dia (pedido uma vez por chamada da função). */
  function login(): Promise<TokenResponse> {
    session ??= requestJson<TokenResponse>({
      url: `${base}/token/v1/autentica/cartaopostagem`,
      method: "POST",
      headers: { Authorization: `Basic ${btoa(`${secret.user}:${secret.accessCode}`)}` },
      body: { numero: secret.card },
      readError: readCorreiosError,
    }).then((response) => {
      if (!response.token) throw new ShippingError("Os Correios não devolveram o acesso. Confira os dados em Configurações › Envio e etiquetas.");
      return response;
    });
    return session;
  }

  async function call<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
    const { token } = await login();
    return requestJson<T>({ url: `${base}${path}`, ...init, headers: { Authorization: `Bearer ${token}` }, readError: readCorreiosError });
  }

  async function contract() {
    const account = (await login()).cartaoPostagem;
    return { contract: text(account?.contrato), dr: text(account?.dr) };
  }

  return {
    async verify() {
      return contract();
    },

    async quote({ from, to, size, service }) {
      const { contract: nuContrato, dr } = await contract();
      const query = new URLSearchParams({
        cepOrigem: onlyDigits(from),
        cepDestino: onlyDigits(to),
        psObjeto: String(Math.max(1, Math.ceil(size.weightKg * 1000))),
        tpObjeto: "2",
        comprimento: String(Math.ceil(size.lengthCm)),
        largura: String(Math.ceil(size.widthCm)),
        altura: String(Math.ceil(size.heightCm)),
        ...(nuContrato ? { nuContrato } : {}),
        ...(dr ? { nuDR: dr } : {}),
      });
      const [price, deadline] = await Promise.allSettled([
        call<Json>(`/preco/v1/nacional/${service.code}?${query}`),
        call<Json>(`/prazo/v1/nacional/${service.code}?${new URLSearchParams({ cepOrigem: onlyDigits(from), cepDestino: onlyDigits(to) })}`),
      ]);
      const failure = [price, deadline].find((result) => result.status === "rejected");
      return {
        serviceCode: service.code,
        serviceName: service.name,
        price: price.status === "fulfilled" ? parseBrazilianNumber(price.value.pcFinal) : null,
        days: deadline.status === "fulfilled" ? parseBrazilianNumber(deadline.value.prazoEntrega) : null,
        problem: failure?.status === "rejected" && failure.reason instanceof ShippingError ? failure.reason.message : null,
      };
    },

    async createLabel(request) {
      const created = await call<Json>("/prepostagem/v1/prepostagens", { method: "POST", body: buildPrePostagem(request, secret.card) });
      const id = text(created.id);
      if (!id) throw new ShippingError("Os Correios não confirmaram a etiqueta. Confira em Pré-postagens no site dos Correios antes de tentar de novo.");
      return { providerRef: id, trackingCode: text(created.codigoObjeto) };
    },

    async labelPdf(providerRef) {
      const ask = (layoutImpressao: string) =>
        call<Json>("/prepostagem/v1/prepostagens/rotulo/assincrono/pdf", {
          method: "POST",
          body: { idsPrePostagem: [providerRef], numeroCartaoPostagem: secret.card, tipoRotulo: "P", formatoRotulo: "ET", layoutImpressao },
        });
      // 10x15 para impressora térmica; se o contrato não aceitar esse formato, o padrão dos Correios.
      const receipt = await ask(THERMAL_LAYOUT).catch((error) => {
        if (error instanceof ShippingError) return ask("PADRAO");
        throw error;
      });
      const receiptId = text(receipt.idRecibo);
      if (!receiptId) throw new ShippingError("Os Correios não prepararam a etiqueta. Tente de novo.");

      const { token } = await login();
      // O PDF fica pronto em alguns segundos: tenta algumas vezes antes de desistir.
      for (let attempt = 0; attempt < 6; attempt += 1) {
        await wait(attempt === 0 ? 800 : 1500);
        const result = await requestWithStatus<Json>({
          url: `${base}/prepostagem/v1/prepostagens/rotulo/download/assincrono/${receiptId}`,
          headers: { Authorization: `Bearer ${token}` },
        });
        if (typeof result.body?.dados === "string") return result.body.dados;
      }
      throw new ShippingError("A etiqueta ainda está sendo preparada pelos Correios. Clique em \"Imprimir etiqueta\" de novo em instantes.");
    },

    async cancelLabel(providerRef) {
      await call(`/prepostagem/v1/prepostagens/${encodeURIComponent(providerRef)}`, { method: "DELETE" });
    },

    async track(trackingCode) {
      return readLastEvent(await call<Json>(`/srorastro/v1/objetos/${encodeURIComponent(trackingCode)}?resultado=U`));
    },
  };
}

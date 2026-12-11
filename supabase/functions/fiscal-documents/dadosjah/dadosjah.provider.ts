// Provedor principal: Dados Jah (https://api-dfe.dadosjah.com.br/v1).
// Cada empresa usa o próprio login (usuário) da Dados Jah; o token dura pouco e é pedido a cada uso.

import { FiscalError, LOGIN_FAILED } from "../errors.ts";
import { requestJson } from "../http.ts";
import { environmentCode, statusFromCode } from "../send.rules.ts";
import {
  buildCorrectionBody,
  buildCancelBody,
  buildEmitBody,
  firstDocument,
  parseCancelEvent,
  parseDocument,
  parseErrorMessage,
  stringifyValues,
} from "./dadosjah.mapper.ts";

import type { CertificateInfo, DadosJahSecret, DocumentRef, EmitRequest, FiscalProvider } from "../provider.types.ts";

const BASE_URL = "https://api-dfe.dadosjah.com.br/v1";
const EMIT_TIMEOUT_MS = 90_000;

type Json = Record<string, unknown>;

const path = (model: DocumentRef["model"]) => (model === "nfe" ? "nfe" : "nfce");

export function createDadosJahProvider(secret: DadosJahSecret): FiscalProvider {
  let token: string | null = null;

  async function login(): Promise<string> {
    if (token) return token;

    const response = await requestJson<Json>({
      url: `${BASE_URL}/auth/user/login`,
      method: "POST",
      body: { email: secret.email, password: secret.password },
      readError: parseErrorMessage,
    }).catch((error) => {
      if (error instanceof Error && error.name === "ProviderValidationError") throw new FiscalError(LOGIN_FAILED);
      throw error;
    });

    const accessToken = (response?.data as Json | undefined)?.accessToken;
    if (typeof accessToken !== "string" || !accessToken) throw new FiscalError(LOGIN_FAILED);
    token = accessToken;
    return token;
  }

  async function call<T = Json>(method: string, route: string, body?: unknown, timeoutMs?: number): Promise<T> {
    return requestJson<T>({
      url: `${BASE_URL}${route}`,
      method,
      body,
      timeoutMs,
      headers: { Authorization: `Bearer ${await login()}` },
      readError: parseErrorMessage,
    });
  }

  return {
    numbersOwnedByProvider: false,

    async verify() {
      await login();
    },

    async configureIssuer(emit) {
      const { CNPJ, CPF, ...rest } = emit;
      await call("POST", "/emit", { emit: stringifyValues({ CNPJCPF: CNPJ ?? CPF, ...rest }) });
    },

    async uploadCertificate(fileBase64, password, extension): Promise<CertificateInfo> {
      const response = await call<Json>("POST", "/certificate", { file: fileBase64, password, extension });
      const data = (response?.data as Json | undefined) ?? {};
      return {
        holder: typeof data.razaoSocial === "string" ? data.razaoSocial : null,
        document: typeof data.cnpj === "string" ? data.cnpj : null,
        expiresAt: typeof data.validade === "string" ? data.validade : null,
      };
    },

    async setNfceCsc(id, cscToken) {
      await call("PATCH", "/user", { nfceCSC: cscToken, nfceIdCSC: id, nfceVersaoQRCode: "2" });
    },

    async emit(request: EmitRequest) {
      const body = buildEmitBody(request.model, request.documentId, request.payload);
      const response = await call("POST", `/${path(request.model)}`, body, EMIT_TIMEOUT_MS);
      return parseDocument(firstDocument(response, request.model));
    },

    async query(ref: DocumentRef) {
      const route = `/${path(ref.model)}?idExternal=${encodeURIComponent(ref.documentId)}&tpAmb=${environmentCode(ref.environment)}`;
      const response = await call("GET", route);
      return parseDocument(firstDocument(response, ref.model));
    },

    async cancel(ref, reason, eventDate) {
      if (!ref.accessKey || !ref.protocol) throw new FiscalError("Esta nota não tem chave de acesso; não dá para cancelar.");

      const body = buildCancelBody({
        environment: environmentCode(ref.environment),
        stateCode: ref.stateCode,
        accessKey: ref.accessKey,
        protocol: ref.protocol,
        reason,
        eventDate,
      });
      const event = parseCancelEvent(await call("POST", `/${path(ref.model)}/cancel`, body, EMIT_TIMEOUT_MS));

      return { ...event, accepted: statusFromCode(event.code) === "cancelled" };
    },

    async download() {
      // A Dados Jah devolve links prontos (pdfLink/xmlLink) na emissão e na consulta.
      return null;
    },

    async correct(ref, request) {
      if (!ref.accessKey) throw new FiscalError("Esta nota não tem chave de acesso; não dá para corrigir.");

      const body = buildCorrectionBody({
        environment: environmentCode(ref.environment),
        stateCode: ref.stateCode,
        accessKey: ref.accessKey,
        issuerDocument: ref.issuerDocument,
        text: request.text,
        sequence: request.sequence,
        eventDate: request.eventDate,
      });
      const event = parseCancelEvent(await call("POST", "/nfe/events", body, EMIT_TIMEOUT_MS));
      return { ...event, accepted: event.code === "135" || event.code === "136" };
    },
  };
}

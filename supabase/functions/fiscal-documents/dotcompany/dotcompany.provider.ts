// Provedor principal: Dotcompany (https://api.dotcompany.com.br/api/v1).
// A Dotcompany controla o número da nota. O Nexo manda a série e o próximo número
// (ex.: continuar do Bling) pelo perfil fiscal, e ela só deixa a numeração avançar.

import { FiscalError } from "../errors.ts";
import { requestFileBase64, requestJson } from "../http.ts";
import { buildBody, parseListedNote, parseNote } from "./dotcompany.mapper.ts";
import { buildFiscalProfile, environmentToTpAmb, parseNumbering, pickEmitterRef } from "./dotcompany.profile.ts";

import type { CertificateInfo, DocumentRef, DotcompanySecret, EmitRequest, FiscalProvider } from "../provider.types.ts";

const BASE_URL = "https://api.dotcompany.com.br/api/v1";
const EMIT_TIMEOUT_MS = 90_000;

type Json = Record<string, unknown>;

function readError(body: unknown): string | null {
  const data = (body ?? {}) as Json;
  if (typeof data.message === "string") return data.message;
  if (typeof data.error === "string") return data.error;
  if (Array.isArray(data.detail)) return data.detail.map((item) => (item as Json)?.msg ?? "").join(" ") || null;
  return null;
}

async function hashKey(value: unknown): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(value)));
  return Array.from(new Uint8Array(digest).slice(0, 8), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function createDotcompanyProvider(secret: DotcompanySecret): FiscalProvider {
  const call = <T = Json>(method: string, route: string, options: { body?: unknown; headers?: Record<string, string>; timeoutMs?: number } = {}) =>
    requestJson<T>({
      url: `${BASE_URL}${route}`,
      method,
      body: options.body,
      timeoutMs: options.timeoutMs,
      headers: { Authorization: `Bearer ${secret.apiKey}`, ...options.headers },
      readError,
    });

  return {
    numbersOwnedByProvider: true,

    async verify() {
      await call("GET", "/emitters");
    },

    async configureIssuer(emit, options) {
      const cnpj = String(emit.CNPJ ?? "");
      if (!/^\d{14}$/.test(cnpj)) throw new FiscalError("Confira o CNPJ da empresa.");

      const route = `/emitters/${cnpj}`;
      await call("PATCH", route, { body: { tp_amb: environmentToTpAmb(options.environment), padrao: true } });
      const current = parseNumbering(await call("GET", `${route}/fiscal-profile`));
      await call("PUT", `${route}/fiscal-profile`, { body: buildFiscalProfile(emit, options, current) });
    },

    async uploadCertificate(fileBase64, password, extension): Promise<CertificateInfo> {
      const form = new FormData();
      const bytes = Uint8Array.from(atob(fileBase64), (char) => char.charCodeAt(0));
      form.append("certificado", new Blob([bytes]), `certificado.${extension || "pfx"}`);
      form.append("senha", password);

      const response = await fetch(`${BASE_URL}/emitters`, {
        method: "POST",
        headers: { Authorization: `Bearer ${secret.apiKey}`, "Idempotency-Key": crypto.randomUUID() },
        body: form,
        signal: AbortSignal.timeout(60_000),
      });
      const data = (await response.json().catch(() => ({}))) as Json;
      if (!response.ok) throw new FiscalError(readError(data) ?? "A Dotcompany não aceitou o certificado.");

      return {
        holder: typeof data.razao_social === "string" ? data.razao_social : null,
        document: typeof data.cnpj === "string" ? data.cnpj : null,
        expiresAt: typeof data.validade_ate === "string" ? data.validade_ate : null,
      };
    },

    async setNfceCsc(id, token) {
      const ref = pickEmitterRef(await call("GET", "/emitters"));
      if (!ref) throw new FiscalError("Envie o certificado digital antes de cadastrar o CSC.");
      await call("PUT", `/emitters/${encodeURIComponent(ref)}/fiscal-profile`, { body: { nfec_idcsc: id, nfec_csc: token } });
    },

    async emit(request: EmitRequest) {
      const body = buildBody(request.model, request.payload, request.documentId);
      const key = `${request.documentId}-${await hashKey(body)}`;
      const response = await call("POST", request.model === "nfe" ? "/nfe" : "/nfce", {
        body: { ...body, idempotency_key: key },
        headers: { "Idempotency-Key": key },
        timeoutMs: EMIT_TIMEOUT_MS,
      });
      return parseNote(response);
    },

    async query(ref: DocumentRef) {
      const model = ref.model === "nfe" ? "55" : "65";
      const response = await call("GET", `/nfe?modelo=${model}&referencia=${encodeURIComponent(ref.documentId)}`);
      return parseListedNote(response);
    },

    async cancel(ref, reason) {
      const notaId = Number(ref.providerId);
      if (!Number.isInteger(notaId)) throw new FiscalError("Esta nota não tem o número de controle da Dotcompany.");

      const key = `cancel-${ref.documentId}`;
      const response = await call<Json>("POST", "/nfe/cancelar", {
        body: { nota_id: notaId, justificativa: reason, idempotency_key: key },
        headers: { "Idempotency-Key": key },
        timeoutMs: EMIT_TIMEOUT_MS,
      });
      const accepted = response.success === true || response.ja_cancelada === true;

      return {
        accepted,
        code: accepted ? "135" : null,
        reason: typeof response.message === "string" ? response.message : null,
        protocol: typeof response.protocolo === "string" ? response.protocolo : null,
      };
    },

    async download(ref, kind) {
      const id = ref.providerId ?? ref.accessKey;
      if (!id) throw new FiscalError("Esta nota não tem o número de controle da Dotcompany.");

      const base = kind === "pdf" && ref.model === "nfce" ? "/nfce" : "/nfe";
      return requestFileBase64({
        url: `${BASE_URL}${base}/${encodeURIComponent(id)}/${kind}`,
        headers: { Authorization: `Bearer ${secret.apiKey}` },
      });
    },

    async correct(ref, request) {
      const notaId = Number(ref.providerId);
      const target = Number.isInteger(notaId) ? { nota_id: notaId } : ref.accessKey ? { chave: ref.accessKey } : null;
      if (!target) throw new FiscalError("Esta nota não tem o número de controle da Dotcompany.");

      const key = `cce-${ref.documentId}-${request.sequence}-${await hashKey(request.text)}`;
      const response = await call<Json>("POST", "/nfe/cce", {
        body: { ...target, correcao: request.text, sequencia: request.sequence, idempotency_key: key },
        headers: { "Idempotency-Key": key },
        timeoutMs: EMIT_TIMEOUT_MS,
      });
      const accepted = response.success === true;

      return {
        accepted,
        code: accepted ? "135" : null,
        reason: typeof response.message === "string" ? response.message : null,
        protocol: typeof response.protocolo === "string" ? response.protocolo : null,
        sequence: typeof response.sequencia === "number" ? response.sequencia : null,
      };
    },
  };
}

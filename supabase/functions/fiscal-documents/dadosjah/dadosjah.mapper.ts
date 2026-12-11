// Converte a nota do Nexo (leiaute oficial em JSON) para o formato da Dados Jah,
// e a resposta da Dados Jah para o formato do Nexo. Funções puras, testadas.

import { emptyResult, statusFromCode, type FiscalModel, type InfNFe, type ProviderResult } from "../send.rules.ts";

type Json = Record<string, unknown>;

/** A Dados Jah recebe todos os valores como texto. */
export function stringifyValues(value: unknown): unknown {
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map(stringifyValues);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Json).map(([key, item]) => [key, stringifyValues(item)]));
  }
  return value;
}

/** Tira o grupo de dentro (ICMSSN102, PISAliq...) e devolve só os campos. */
function unwrapGroup(group: unknown): Json {
  const values = Object.values((group as Json) ?? {});
  return (values[0] as Json) ?? {};
}

/**
 * ICMS na Dados Jah: um grupo só, com o código no campo "CST".
 * No Simples o código é o CSOSN (101, 102, 500...); no regime normal, o CST (00, 60...).
 */
export function mapIcms(group: unknown): Json {
  const { CSOSN, CST, ...rest } = unwrapGroup(group);
  return { ...rest, CST: CSOSN ?? CST };
}

function mapItem(item: Json): Json {
  const tax = (item.imposto as Json) ?? {};
  const imposto: Json = {
    ...tax,
    ICMS: mapIcms(tax.ICMS),
    PIS: unwrapGroup(tax.PIS),
    COFINS: unwrapGroup(tax.COFINS),
  };

  return { ...item, imposto };
}

function withDocumentField(person: Json | undefined): Json | undefined {
  if (!person) return undefined;
  const { CNPJ, CPF, ...rest } = person;
  const document = CNPJ ?? CPF;
  return document ? { CNPJCPF: document, ...rest } : rest;
}

/** Nota no formato "infNF" da Dados Jah. */
export function toDadosJahInfNF(payload: InfNFe): Json {
  const { ide, emit, dest, det, ...rest } = payload;
  const { mod: _model, ...ideRest } = (ide as Json) ?? {};
  const mappedDest = withDocumentField(dest as Json | undefined);

  const infNF: Json = {
    ...rest,
    ide: ideRest,
    emit: withDocumentField(emit as Json),
    ...(mappedDest ? { dest: mappedDest } : {}),
    det: ((det as Json[]) ?? []).map(mapItem),
  };

  return stringifyValues(infNF) as Json;
}

/** Corpo do pedido de emissão. */
export function buildEmitBody(model: FiscalModel, idExternal: string, payload: InfNFe): Json {
  const key = model === "nfe" ? "NFe" : "NFCe";
  return { async: false, [key]: [{ idExternal, infNF: toDadosJahInfNF(payload) }] };
}

const text = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const result = String(value).trim();
  return result ? result : null;
};

const integer = (value: unknown): number | null => {
  const result = Number(text(value));
  return Number.isInteger(result) && result > 0 ? result : null;
};

/** Primeira nota da resposta (data.NFe[0] ou data.NFCe[0]). */
export function firstDocument(response: unknown, model: FiscalModel): Json | null {
  const data = ((response as Json)?.data as Json) ?? {};
  const list = (data[model === "nfe" ? "NFe" : "NFCe"] ?? data.NFe ?? data.NFCe) as Json[] | undefined;
  return Array.isArray(list) && list.length > 0 ? list[0] : null;
}

/** Nota da Dados Jah → resultado do Nexo. */
export function parseDocument(document: Json | null): ProviderResult {
  if (!document) return emptyResult("not_found");

  const code = text(document.cStat);
  const status = statusFromCode(code);

  return {
    status,
    statusCode: code,
    reason: text(document.xMotivo),
    accessKey: status === "authorized" || status === "denied" || status === "cancelled" ? text(document.chDfe) : null,
    protocol: text(document.nProt),
    providerId: text(document.idDfe),
    number: integer(document.nNF),
    series: integer(document.serie) ?? (text(document.serie) === "0" ? 0 : null),
    pdfUrl: text(document.pdfLink),
    xmlUrl: text(document.xmlLink),
    issuedAt: text(document.dhRecbto) ?? text(document.dhEmi),
  };
}

/** Mensagem de erro da Dados Jah ({ statusCode, message: [...], error }). */
export function parseErrorMessage(body: unknown): string | null {
  const message = (body as Json)?.message;
  if (Array.isArray(message)) return message.map(String).join(" ") || null;
  return text(message);
}

/** Corpo do cancelamento. */
export function buildCancelBody(input: {
  environment: number;
  stateCode: number;
  accessKey: string;
  protocol: string;
  reason: string;
  eventDate: string;
}): Json {
  return stringifyValues({
    async: false,
    tpAmb: input.environment,
    events: [
      { cUF: input.stateCode, chDfe: input.accessKey, dhEvento: input.eventDate, nProt: input.protocol, xJust: input.reason },
    ],
  }) as Json;
}

/** Primeiro evento da resposta (cancelamento ou carta de correção). */
export function parseCancelEvent(response: unknown): { code: string | null; reason: string | null; protocol: string | null } {
  const events = (((response as Json)?.data as Json)?.events as Json[] | undefined) ?? [];
  const event = events[0] ?? {};
  return { code: text(event.cStat), reason: text(event.xMotivo), protocol: text(event.nProtEvt) ?? text(event.nProt) };
}

/** Carta de correção (evento 110110). */
export function buildCorrectionBody(input: {
  environment: number;
  stateCode: number;
  accessKey: string;
  issuerDocument: string;
  text: string;
  sequence: number;
  eventDate: string;
}): Json {
  return stringifyValues({
    async: false,
    tpAmb: input.environment,
    events: [
      {
        tpEvento: "110110",
        chDfe: input.accessKey,
        dhEvento: input.eventDate,
        cOrgao: input.stateCode,
        CNPJ: input.issuerDocument,
        nSeqEvento: input.sequence,
        xCorrecao: input.text,
      },
    ],
  }) as Json;
}

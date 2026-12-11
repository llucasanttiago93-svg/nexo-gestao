// Regras puras para preparar a nota na hora do envio e entender a resposta da SEFAZ.
// Sem Deno nem rede: testado com Vitest (send.rules.test.ts).

export type FiscalModel = "nfe" | "nfce";
export type FiscalEnvironment = "homologation" | "production";
export type InfNFe = Record<string, unknown>;

export type ResultStatus = "authorized" | "rejected" | "denied" | "cancelled" | "processing" | "not_found";

/** Resposta de um provedor, já no formato do Nexo. */
export interface ProviderResult {
  status: ResultStatus;
  statusCode: string | null;
  reason: string | null;
  accessKey: string | null;
  protocol: string | null;
  providerId: string | null;
  number: number | null;
  series: number | null;
  pdfUrl: string | null;
  xmlUrl: string | null;
  issuedAt: string | null;
}

export interface SendInfo {
  model: FiscalModel;
  environment: FiscalEnvironment;
  series: number;
  number: number;
  issuedAt: Date;
  /** Código numérico aleatório de 8 números que entra na chave de acesso. */
  randomCode: string;
}

export const HOMOLOGATION_NAME = "NF-E EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL";
export const HOMOLOGATION_ITEM = "NOTA FISCAL EMITIDA EM AMBIENTE DE HOMOLOGACAO - SEM VALOR FISCAL";

export function emptyResult(status: ResultStatus, reason: string | null = null): ProviderResult {
  return {
    status,
    statusCode: null,
    reason,
    accessKey: null,
    protocol: null,
    providerId: null,
    number: null,
    series: null,
    pdfUrl: null,
    xmlUrl: null,
    issuedAt: null,
  };
}

/** Data e hora no formato da nota, no horário de Brasília (sem horário de verão desde 2019). */
export function formatBrasiliaDate(date: Date): string {
  const shifted = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  return `${shifted.toISOString().slice(0, 19)}-03:00`;
}

/** Código numérico da chave: 8 números, diferente do número da nota. */
export function buildRandomCode(number: number, random: () => number = Math.random): string {
  for (;;) {
    const code = String(Math.floor(random() * 99_999_999) + 1).padStart(8, "0");
    if (Number(code) !== number) return code;
  }
}

export function environmentCode(environment: FiscalEnvironment): number {
  return environment === "production" ? 1 : 2;
}

function markHomologation(payload: InfNFe, model: FiscalModel): InfNFe {
  const dest = payload.dest as Record<string, unknown> | undefined;
  const det = (payload.det as Record<string, unknown>[] | undefined) ?? [];
  const markedDest = dest ? { ...dest, xNome: HOMOLOGATION_NAME } : undefined;

  // Na NFC-e de teste a SEFAZ exige esse texto na descrição do primeiro item.
  const markedDet =
    model === "nfce"
      ? det.map((item, index) =>
          index === 0 ? { ...item, prod: { ...(item.prod as Record<string, unknown>), xProd: HOMOLOGATION_ITEM } } : item,
        )
      : det;

  return { ...payload, ...(markedDest ? { dest: markedDest } : {}), det: markedDet };
}

/** Completa a nota com número, série, data e ambiente. */
export function prepareForSend(payload: InfNFe, info: SendInfo): InfNFe {
  const ide = (payload.ide as Record<string, unknown>) ?? {};
  const prepared: InfNFe = {
    ...payload,
    ide: {
      ...ide,
      cNF: info.randomCode,
      serie: info.series,
      nNF: info.number,
      dhEmi: formatBrasiliaDate(info.issuedAt),
      tpAmb: environmentCode(info.environment),
    },
  };

  return info.environment === "homologation" ? markHomologation(prepared, info.model) : prepared;
}

const AUTHORIZED = new Set(["100", "150"]);
const DENIED = new Set(["110", "205", "301", "302", "303"]);
const CANCELLED = new Set(["101", "151", "135", "155"]);
const PROCESSING = new Set(["103", "105"]);

/** Situação da nota a partir do código de resposta da SEFAZ (cStat). */
export function statusFromCode(code: string | null | undefined): ResultStatus {
  const value = String(code ?? "").trim();
  if (!value) return "processing";
  if (AUTHORIZED.has(value)) return "authorized";
  if (DENIED.has(value)) return "denied";
  if (CANCELLED.has(value)) return "cancelled";
  if (PROCESSING.has(value)) return "processing";
  return "rejected";
}

/** O cancelamento foi aceito? (135/155 = evento registrado; 101/151 = nota já cancelada). */
export function isCancelAccepted(code: string | null | undefined): boolean {
  return CANCELLED.has(String(code ?? "").trim());
}

export const MIN_CANCEL_REASON = 15;

/** Justificativa aceita pela SEFAZ: 15 a 255 caracteres, sem acentos problemáticos nas pontas. */
export function normalizeCancelReason(reason: string): string | null {
  const text = reason.replace(/\s+/g, " ").trim();
  if (text.length < MIN_CANCEL_REASON) return null;
  return text.slice(0, 255);
}

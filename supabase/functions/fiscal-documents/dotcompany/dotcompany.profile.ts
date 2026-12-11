// Perfil fiscal da empresa na Dotcompany (PUT /emitters/{cnpj}/fiscal-profile).
// Funções puras: recebem o emitente montado pelo Nexo e devolvem o corpo que a Dotcompany espera.

import type { IssuerOptions } from "../provider.types.ts";

type Json = Record<string, unknown>;

export interface ProviderNumbering {
  model: "55" | "65";
  series: string;
  nextNumber: number;
}

const REGIME_BY_CRT: Record<string, string> = { "1": "SIMPLES", "2": "SIMPLES", "4": "MEI" };

const text = (value: unknown) => (value === undefined || value === null ? "" : String(value).trim());

function optional(key: string, value: unknown): Json {
  const clean = text(value);
  return clean ? { [key]: clean } : {};
}

function addressFields(address: Json): Json {
  return {
    ...optional("logradouro", address.xLgr),
    ...optional("numero", address.nro),
    ...optional("complemento", address.xCpl),
    ...optional("bairro", address.xBairro),
    ...optional("cidade", address.xMun),
    ...optional("uf", address.UF),
    ...optional("cep", address.CEP),
    ...optional("telefone", address.fone),
  };
}

/** Lê a numeração atual da Dotcompany (resposta do GET do perfil fiscal). */
export function parseNumbering(response: unknown): ProviderNumbering[] {
  const list = ((response ?? {}) as Json).numeracao;
  if (!Array.isArray(list)) return [];

  return list.flatMap((item) => {
    const row = (item ?? {}) as Json;
    const model = text(row.modelo);
    const nextNumber = Number(row.proximo_numero);
    if ((model !== "55" && model !== "65") || !Number.isInteger(nextNumber)) return [];
    return [{ model, series: text(row.serie), nextNumber }];
  });
}

/** Só pede para avançar a numeração; nunca voltar (a SEFAZ recusaria por número repetido). */
function numberingFields(options: IssuerOptions, current: ProviderNumbering[]): Json {
  if (!options.nextNumbers) return {};

  const pick = (model: "55" | "65", series: number, wanted: number, key: string): Json => {
    const now = current.find((item) => item.model === model && item.series === String(series));
    if (wanted < 1 || (now && now.nextNumber >= wanted)) return {};
    return { [key]: wanted };
  };

  const fields = {
    ...pick("55", options.nfeSeries, options.nextNumbers.nfe, "proximo_numero_nfe"),
    ...pick("65", options.nfceSeries, options.nextNumbers.nfce, "proximo_numero_nfce"),
  };
  return Object.keys(fields).length ? { ...fields, confirmar_salto_numeracao: true } : {};
}

export function buildFiscalProfile(emit: Json, options: IssuerOptions, current: ProviderNumbering[] = []): Json {
  const crt = text(emit.CRT);
  const regime = REGIME_BY_CRT[crt];

  return {
    ...optional("razao_social", emit.xNome),
    confirmar_razao_social_sem_receita: true,
    inscricao_estadual: text(emit.IE) || "ISENTO",
    ...optional("inscricao_municipal", emit.IM),
    ...optional("nome_fantasia", emit.xFant),
    ...optional("cnae", emit.CNAE),
    ...addressFields((emit.enderEmit ?? {}) as Json),
    crt,
    ...(regime ? { regime_tributario: regime } : {}),
    serie_nfe: String(options.nfeSeries),
    serie_nfce: String(options.nfceSeries),
    ...numberingFields(options, current),
  };
}

/** Escolhe o emissor da conta: o padrão, ou o único cadastrado. */
export function pickEmitterRef(response: unknown): string | null {
  const list = ((response ?? {}) as Json).emissores;
  if (!Array.isArray(list) || list.length === 0) return null;

  const rows = list.map((item) => (item ?? {}) as Json);
  const chosen = rows.find((row) => row.padrao === true) ?? (rows.length === 1 ? rows[0] : null);
  return chosen ? text(chosen.cnpj) || text(chosen.id) || null : null;
}

export function environmentToTpAmb(environment: IssuerOptions["environment"]): number {
  return environment === "production" ? 1 : 2;
}

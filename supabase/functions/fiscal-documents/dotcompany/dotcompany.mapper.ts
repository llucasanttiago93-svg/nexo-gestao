// Converte a nota do Nexo (leiaute oficial em JSON) para o formato da Dotcompany (provedor principal),
// e a resposta dela para o formato do Nexo. Funções puras, testadas.
// Na Dotcompany o número da nota é controlado por ela (o Nexo só informa série e próximo número).
// Atenção: a API dela ainda não tem campo para o marketplace (infIntermed) na NF-e.

import { emptyResult, statusFromCode, type FiscalModel, type InfNFe, type ProviderResult } from "../send.rules.ts";

type Json = Record<string, unknown>;

const obj = (value: unknown): Json => (value && typeof value === "object" ? (value as Json) : {});
const inner = (group: unknown): Json => obj(Object.values(obj(group))[0]);

const text = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const result = String(value).trim();
  return result ? result : null;
};

function mapTaxes(imposto: Json): Json {
  const icms = inner(imposto.ICMS);
  const pis = inner(imposto.PIS);
  const cofins = inner(imposto.COFINS);
  const icmsCode = icms.CSOSN ? { csosn: String(icms.CSOSN) } : { cst_icms: String(icms.CST ?? "") };

  return {
    ...icmsCode,
    ...(icms.pICMS !== undefined ? { aliquota_icms: icms.pICMS } : {}),
    cst_pis: String(pis.CST ?? ""),
    ...(pis.pPIS ? { aliquota_pis: pis.pPIS } : {}),
    cst_cofins: String(cofins.CST ?? ""),
    ...(cofins.pCOFINS ? { aliquota_cofins: cofins.pCOFINS } : {}),
  };
}

function mapItem(item: Json): Json {
  const prod = obj(item.prod);
  const gtin = text(prod.cEAN);

  return {
    codigo_produto: prod.cProd,
    descricao: prod.xProd,
    ncm: prod.NCM,
    cfop: prod.CFOP,
    unidade: prod.uCom,
    quantidade: prod.qCom,
    valor_unitario: prod.vUnCom,
    ...(prod.vDesc ? { valor_desconto: prod.vDesc } : {}),
    origem: String(inner(obj(item.imposto).ICMS).orig ?? 0),
    ...(gtin && gtin !== "SEM GTIN" ? { gtin } : {}),
    ...(prod.CEST ? { cest: prod.CEST } : {}),
    ...mapTaxes(obj(item.imposto)),
  };
}

function mapRecipient(dest: Json, finalConsumer: boolean): Json {
  const address = obj(dest.enderDest);

  return {
    nome: dest.xNome,
    cpf_cnpj: dest.CNPJ ?? dest.CPF ?? null,
    indicador_ie: text(dest.indIEDest),
    ...(dest.IE ? { inscricao_estadual: dest.IE } : {}),
    ...(dest.email ? { email: dest.email } : {}),
    logradouro: address.xLgr,
    numero: address.nro,
    ...(address.xCpl ? { complemento: address.xCpl } : {}),
    bairro: address.xBairro,
    codigo_municipio: address.cMun,
    municipio: address.xMun,
    uf: address.UF,
    cep: address.CEP,
    consumidor_final: finalConsumer,
  };
}

function mapPayment(pag: Json): Json {
  const detail = obj((pag.detPag as Json[] | undefined)?.[0]);
  return { forma: text(detail.tPag) ?? "99", valor: detail.vPag, ...(detail.card ? { card: { integrado: false } } : {}) };
}

/** Corpo da NF-e (POST /api/v1/nfe). */
export function buildNfeBody(payload: InfNFe, reference: string): Json {
  const ide = obj(payload.ide);
  const totals = obj(obj(payload.total).ICMSTot);
  const shipping = Number(totals.vFrete ?? 0);
  const info = text(obj(payload.infAdic).infCpl);

  return {
    natureza_operacao: ide.natOp,
    finalidade: "1",
    destinatario: mapRecipient(obj(payload.dest), Number(ide.indFinal) === 1),
    itens: ((payload.det as Json[]) ?? []).map(mapItem),
    frete: { modalidade: String(obj(payload.transp).modFrete ?? 9), valor: shipping },
    pagamento: mapPayment(obj(payload.pag)),
    ...(info ? { informacoes_adicionais: info } : {}),
    referencia: reference,
  };
}

/** Corpo da NFC-e (POST /api/v1/nfce). */
export function buildNfceBody(payload: InfNFe, reference: string): Json {
  const dest = obj(payload.dest);
  const document = dest.CPF ?? dest.CNPJ;
  const detail = obj((obj(payload.pag).detPag as Json[] | undefined)?.[0]);
  const info = text(obj(payload.infAdic).infCpl);

  return {
    itens: ((payload.det as Json[]) ?? []).map(mapItem),
    pagamentos: [{ forma: text(detail.tPag) ?? "99", valor: detail.vPag, ...(text(detail.tPag) === "99" ? { descricao: "Outros" } : {}) }],
    ...(document ? { consumidor: { cpf_cnpj: document, ...(dest.xNome ? { nome: dest.xNome } : {}) } } : {}),
    presenca: "1",
    ...(info ? { informacoes_adicionais: info } : {}),
    referencia: reference,
  };
}

export function buildBody(model: FiscalModel, payload: InfNFe, reference: string): Json {
  return model === "nfe" ? buildNfeBody(payload, reference) : buildNfceBody(payload, reference);
}

const integer = (value: unknown): number | null => {
  const result = Number(text(value));
  return Number.isInteger(result) && result >= 0 && text(value) !== null ? result : null;
};

function errorText(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  const data = obj(value);
  return text(data.mensagem) ?? text(data.message) ?? text(data.xMotivo) ?? null;
}

/** Resposta da emissão/listagem da Dotcompany → resultado do Nexo. */
export function parseNote(response: unknown): ProviderResult {
  const data = obj(response);
  if (!Object.keys(data).length) return emptyResult("not_found");

  const code = text(data.cstat ?? data.cStat ?? obj(data.erro).cstat);
  const authorized = data.autorizada === true;
  const status = authorized ? "authorized" : data.pendente === true ? "processing" : code ? statusFromCode(code) : "rejected";
  const links = obj(data.links);

  return {
    status,
    statusCode: code ?? (authorized ? "100" : null),
    reason: errorText(data.erro) ?? text(data.message),
    accessKey: text(data.chave_acesso),
    protocol: text(data.protocolo),
    providerId: text(data.nota_id ?? data.id),
    number: integer(data.numero),
    series: integer(data.serie),
    pdfUrl: text(links.pdf ?? data.danfe_url),
    xmlUrl: text(links.xml),
    issuedAt: text(data.data_autorizacao ?? data.data_emissao),
  };
}

const LISTED_STATUS: Record<string, ProviderResult["status"]> = {
  autorizada: "authorized",
  cancelada: "cancelled",
  denegada: "denied",
  rejeitada: "rejected",
};

/** Linha da listagem (GET /api/v1/nfe?referencia=) → resultado do Nexo. */
export function parseListedNote(response: unknown): ProviderResult {
  const rows = (obj(response).documentos as Json[] | undefined) ?? [];
  const row = rows[0];
  if (!row) return emptyResult("not_found");

  const situation = (text(row.situacao) ?? "").toLowerCase();

  return {
    ...emptyResult(LISTED_STATUS[situation] ?? "processing", text(row.situacao)),
    accessKey: text(row.chave),
    protocol: text(row.protocolo),
    providerId: text(row.documento_id),
    number: integer(row.numero),
    series: integer(row.serie),
    issuedAt: text(row.data_emissao),
  };
}

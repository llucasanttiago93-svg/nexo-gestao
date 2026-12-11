import { describe, expect, it } from "vitest";

import { buildFiscalDraft } from "@/features/fiscal/fiscal.payload.rules";
import { sampleDraftInput } from "@/features/fiscal/fiscal.test-data";

import {
  buildCancelBody,
  buildCorrectionBody,
  buildEmitBody,
  firstDocument,
  mapIcms,
  parseCancelEvent,
  parseDocument,
  parseErrorMessage,
  toDadosJahInfNF,
} from "./dadosjah.mapper.ts";

type Obj = Record<string, unknown>;
const get = (value: unknown, ...path: (string | number)[]): unknown =>
  path.reduce<unknown>((current, key) => (current as Obj | undefined)?.[key as string], value);

describe("toDadosJahInfNF", () => {
  const infNF = toDadosJahInfNF(buildFiscalDraft(sampleDraftInput()).payload);

  it("usa CNPJCPF no emitente e no cliente", () => {
    expect(get(infNF, "emit", "CNPJCPF")).toBe("11222333000181");
    expect(get(infNF, "emit", "CNPJ")).toBeUndefined();
    expect(get(infNF, "dest", "CNPJCPF")).toBe("52998224725");
    expect(get(infNF, "dest", "CPF")).toBeUndefined();
  });

  it("ICMS do Simples vai num grupo só, com o CSOSN no campo CST", () => {
    expect(get(infNF, "det", 0, "imposto", "ICMS")).toEqual({ orig: "0", CST: "102" });
  });

  it("PIS e COFINS sem o grupo de dentro", () => {
    expect(get(infNF, "det", 0, "imposto", "PIS", "CST")).toBe("49");
    expect(get(infNF, "det", 0, "imposto", "COFINS", "CST")).toBe("49");
  });

  it("envia os valores como texto e tira o modelo do ide", () => {
    expect(get(infNF, "total", "ICMSTot", "vNF")).toBe("137");
    expect(get(infNF, "ide", "mod")).toBeUndefined();
    expect(get(infNF, "ide", "tpNF")).toBe("1");
  });

  it("regime normal mantém CST, base e alíquota", () => {
    expect(mapIcms({ ICMS00: { orig: 0, CST: "00", modBC: 3, vBC: 10, pICMS: 18, vICMS: 1.8 } })).toEqual({
      orig: 0,
      CST: "00",
      modBC: 3,
      vBC: 10,
      pICMS: 18,
      vICMS: 1.8,
    });
  });
});

describe("buildEmitBody", () => {
  it("NF-e vai em NFe e NFC-e em NFCe, síncrono e com o id do Nexo", () => {
    const payload = buildFiscalDraft(sampleDraftInput()).payload;

    expect(Object.keys(buildEmitBody("nfe", "doc-1", payload))).toEqual(["async", "NFe"]);
    expect(get(buildEmitBody("nfce", "doc-1", payload), "NFCe", 0, "idExternal")).toBe("doc-1");
    expect(buildEmitBody("nfe", "doc-1", payload).async).toBe(false);
  });
});

describe("parseDocument", () => {
  it("nota autorizada", () => {
    const response = {
      data: {
        NFe: [{ idDfe: "x1", nNF: "1049", serie: "1", chDfe: "3".repeat(44), cStat: "100", xMotivo: "Autorizado o uso da NF-e", nProt: "135", pdfLink: "https://pdf" }],
      },
    };
    const result = parseDocument(firstDocument(response, "nfe"));

    expect(result.status).toBe("authorized");
    expect(result.number).toBe(1049);
    expect(result.accessKey).toHaveLength(44);
    expect(result.pdfUrl).toBe("https://pdf");
  });

  it("nota rejeitada não guarda chave", () => {
    const result = parseDocument({ cStat: "271", xMotivo: "Rejeição: município", chDfe: "123" });

    expect(result.status).toBe("rejected");
    expect(result.reason).toBe("Rejeição: município");
    expect(result.accessKey).toBeNull();
  });

  it("sem nota na resposta = não encontrada", () => {
    expect(parseDocument(firstDocument({ data: { NFe: [] } }, "nfe")).status).toBe("not_found");
  });

  it("série zero é aceita", () => {
    expect(parseDocument({ cStat: "100", serie: "0" }).series).toBe(0);
  });
});

describe("erros e cancelamento", () => {
  it("junta as mensagens de erro", () => {
    expect(parseErrorMessage({ statusCode: 400, message: ["CEP inválido", "NCM inválido"] })).toBe("CEP inválido NCM inválido");
    expect(parseErrorMessage({ message: "Falhou" })).toBe("Falhou");
    expect(parseErrorMessage(null)).toBeNull();
  });

  it("monta o pedido de cancelamento", () => {
    const body = buildCancelBody({ environment: 2, stateCode: 35, accessKey: "k", protocol: "p", reason: "Cliente desistiu da compra", eventDate: "2026-12-11T10:00:00-03:00" });

    expect(body.async).toBe(false);
    expect(get(body, "events", 0, "cUF")).toBe("35");
    expect(get(body, "tpAmb")).toBe("2");
  });

  it("lê o evento de cancelamento", () => {
    expect(parseCancelEvent({ data: { events: [{ cStat: "135", xMotivo: "Evento registrado", nProt: "9" }] } })).toEqual({
      code: "135",
      reason: "Evento registrado",
      protocol: "9",
    });
  });
});

describe("carta de correção", () => {
  it("monta o evento 110110 com o CNPJ e a sequência", () => {
    const body = buildCorrectionBody({
      environment: 2,
      stateCode: 35,
      accessKey: "3".repeat(44),
      issuerDocument: "12345678000195",
      text: "Onde se lê caixa azul, leia caixa verde",
      sequence: 2,
      eventDate: "2026-12-11T10:00:00-03:00",
    });
    expect(body.tpAmb).toBe("2");
    expect(get(body, "events", 0)).toMatchObject({
      tpEvento: "110110",
      cOrgao: "35",
      CNPJ: "12345678000195",
      nSeqEvento: "2",
      xCorrecao: "Onde se lê caixa azul, leia caixa verde",
    });
  });

  it("lê o protocolo do evento", () => {
    const response = { data: { events: [{ cStat: "135", xMotivo: "Evento registrado", nProtEvt: "135260000000001" }] } };
    expect(parseCancelEvent(response)).toEqual({ code: "135", reason: "Evento registrado", protocol: "135260000000001" });
  });
});

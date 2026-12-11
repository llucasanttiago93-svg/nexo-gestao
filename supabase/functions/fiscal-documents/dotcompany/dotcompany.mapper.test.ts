import { describe, expect, it } from "vitest";

import { buildFiscalDraft } from "@/features/fiscal/fiscal.payload.rules";
import { sampleDraftInput } from "@/features/fiscal/fiscal.test-data";

import { buildNfceBody, buildNfeBody, parseListedNote, parseNote } from "./dotcompany.mapper.ts";

type Obj = Record<string, unknown>;

describe("buildNfeBody", () => {
  const body = buildNfeBody(buildFiscalDraft(sampleDraftInput()).payload, "doc-1");
  const items = body.itens as Obj[];

  it("leva cliente, itens, frete, pagamento e referência", () => {
    expect((body.destinatario as Obj).cpf_cnpj).toBe("52998224725");
    expect((body.destinatario as Obj).consumidor_final).toBe(true);
    expect(items).toHaveLength(2);
    expect(body.frete).toEqual({ modalidade: "0", valor: 20 });
    expect((body.pagamento as Obj).forma).toBe("17");
    expect(body.referencia).toBe("doc-1");
  });

  it("Simples manda CSOSN e nunca CST do ICMS", () => {
    expect(items[0].csosn).toBe("102");
    expect(items[0].cst_icms).toBeUndefined();
    expect(items[0].cst_pis).toBe("49");
  });

  it("sem código de barras não manda gtin", () => {
    expect(items[0].gtin).toBe("7891000315507");
    expect(items[1].gtin).toBeUndefined();
  });
});

describe("buildNfceBody", () => {
  it("cupom com CPF do consumidor e presença no balcão", () => {
    const payload = buildFiscalDraft(sampleDraftInput({ model: "nfce", presence: "in_person" })).payload;
    const body = buildNfceBody(payload, "doc-2");

    expect((body.consumidor as Obj).cpf_cnpj).toBe("52998224725");
    expect(body.presenca).toBe("1");
    expect((body.pagamentos as Obj[])[0].forma).toBe("17");
  });
});

describe("respostas", () => {
  it("nota autorizada", () => {
    const result = parseNote({ success: true, autorizada: true, nota_id: 77, numero: "15", serie: "2", chave_acesso: "k", protocolo: "p", links: { pdf: "u" } });

    expect(result).toMatchObject({ status: "authorized", number: 15, series: 2, providerId: "77", pdfUrl: "u" });
  });

  it("nota rejeitada com motivo", () => {
    const result = parseNote({ success: false, autorizada: false, message: "Rejeição 778: NCM inválido", erro: { cstat: "778" } });

    expect(result.status).toBe("rejected");
    expect(result.reason).toBe("Rejeição 778: NCM inválido");
  });

  it("lote ainda processando", () => {
    expect(parseNote({ success: false, autorizada: false, pendente: true }).status).toBe("processing");
  });

  it("listagem pela referência", () => {
    expect(parseListedNote({ documentos: [{ situacao: "autorizada", numero: "3", serie: "2", chave: "k" }] }).status).toBe("authorized");
    expect(parseListedNote({ documentos: [] }).status).toBe("not_found");
  });
});

import { describe, expect, it } from "vitest";

import { buildFiscalDraft } from "@/features/fiscal/fiscal.payload.rules";
import { sampleDraftInput } from "@/features/fiscal/fiscal.test-data";

type Obj = Record<string, unknown>;
const get = (value: unknown, ...path: (string | number)[]): unknown =>
  path.reduce<unknown>((current, key) => (current as Obj | undefined)?.[key as string], value);

describe("buildFiscalDraft", () => {
  it("monta totais com desconto e frete rateados", () => {
    const draft = buildFiscalDraft(sampleDraftInput());
    const totals = get(draft.payload, "total", "ICMSTot") as Obj;

    expect(totals.vProd).toBe(130);
    expect(totals.vDesc).toBe(13);
    expect(totals.vFrete).toBe(20);
    expect(totals.vNF).toBe(137);
    expect(draft.total).toBe(137);
  });

  it("Simples: CSOSN 102, sem ICMS destacado e com o aviso do Simples", () => {
    const draft = buildFiscalDraft(sampleDraftInput());

    expect(get(draft.payload, "det", 0, "imposto", "ICMS")).toEqual({ ICMSSN102: { orig: 0, CSOSN: "102" } });
    expect(get(draft.payload, "total", "ICMSTot", "vICMS")).toBe(0);
    expect(get(draft.payload, "emit", "CRT")).toBe(1);
    expect(String(get(draft.payload, "infAdic", "infCpl"))).toContain("SIMPLES NACIONAL");
  });

  it("venda para outro estado: CFOP 6102 e destino interestadual", () => {
    const draft = buildFiscalDraft(sampleDraftInput());

    expect(get(draft.payload, "det", 0, "prod", "CFOP")).toBe("6102");
    expect(get(draft.payload, "ide", "idDest")).toBe(2);
    expect(get(draft.payload, "ide", "indFinal")).toBe(1);
    expect(get(draft.payload, "ide", "indIntermed")).toBe(0);
  });

  it("cliente pessoa física: CPF, não contribuinte e endereço sem número vira S/N", () => {
    const dest = get(buildFiscalDraft(sampleDraftInput()).payload, "dest") as Obj;

    expect(dest.CPF).toBe("52998224725");
    expect(dest.indIEDest).toBe(9);
    expect(get(dest, "enderDest", "nro")).toBe("S/N");
  });

  it("produto sem código de barras usa SEM GTIN", () => {
    expect(get(buildFiscalDraft(sampleDraftInput()).payload, "det", 1, "prod", "cEAN")).toBe("SEM GTIN");
  });

  it("Lucro Presumido destaca ICMS, PIS e COFINS", () => {
    const input = sampleDraftInput();
    const draft = buildFiscalDraft({ ...input, issuer: { ...input.issuer, regime: "presumido" }, recipient: { ...input.recipient!, address: { ...input.recipient!.address!, state: "SP", cityCode: "3550308" } } });
    const totals = get(draft.payload, "total", "ICMSTot") as Obj;

    expect(get(draft.payload, "emit", "CRT")).toBe(3);
    expect(totals.vICMS).toBe(24.66);
    expect(totals.vPIS).toBe(0.89);
    expect(totals.vCOFINS).toBe(4.11);
  });

  it("NFC-e: modelo 65, presencial, cupom e CPF opcional", () => {
    const draft = buildFiscalDraft(sampleDraftInput({ model: "nfce", presence: "in_person", shipping: 0 }));

    expect(get(draft.payload, "ide", "mod")).toBe(65);
    expect(get(draft.payload, "ide", "tpImp")).toBe(4);
    expect(get(draft.payload, "ide", "indPres")).toBe(1);
    expect(get(draft.payload, "ide", "idDest")).toBe(1);
    expect(get(draft.payload, "dest")).toEqual({ CPF: "52998224725", xNome: "Maria Cliente", indIEDest: 9 });
  });

  it("marketplace informa o intermediador", () => {
    const draft = buildFiscalDraft(
      sampleDraftInput({ presence: "marketplace", intermediary: { cnpj: "03.007.331/0001-41", sellerId: "LOJAEXEMPLO" } }),
    );

    expect(get(draft.payload, "ide", "indIntermed")).toBe(1);
    expect(get(draft.payload, "infIntermed")).toEqual({ CNPJ: "03007331000141", idCadIntTran: "LOJAEXEMPLO" });
  });

  it("cartão informa pagamento não integrado", () => {
    const draft = buildFiscalDraft(sampleDraftInput({ paymentMethod: "credit_card" }));
    expect(get(draft.payload, "pag", "detPag", 0)).toMatchObject({ tPag: "03", card: { tpIntegra: 2 } });
  });

  it("pagamento dividido vira uma linha por forma", () => {
    const base = buildFiscalDraft(sampleDraftInput());
    const half = Math.round((base.total / 2) * 100) / 100;
    const payments = [
      { method: "cash", amount: half },
      { method: "pix", amount: Math.round((base.total - half) * 100) / 100 },
    ];
    const draft = buildFiscalDraft(sampleDraftInput({ paymentMethod: "multiple", payments }));

    expect(get(draft.payload, "pag", "detPag", 0)).toMatchObject({ tPag: "01", vPag: half });
    expect(get(draft.payload, "pag", "detPag", 1)).toMatchObject({ tPag: "17" });
  });

  it("pagamentos que não fecham com o total são ignorados (usa o total numa linha só)", () => {
    const draft = buildFiscalDraft(sampleDraftInput({ paymentMethod: "pix", payments: [{ method: "cash", amount: 0.01 }] }));
    expect(get(draft.payload, "pag", "detPag", 1)).toBeUndefined();
    expect(get(draft.payload, "pag", "detPag", 0)).toMatchObject({ tPag: "17", vPag: draft.total });
  });
});

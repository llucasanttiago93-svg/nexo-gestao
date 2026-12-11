import { describe, expect, it } from "vitest";

import {
  HOMOLOGATION_ITEM,
  HOMOLOGATION_NAME,
  buildRandomCode,
  formatBrasiliaDate,
  isCancelAccepted,
  normalizeCancelReason,
  prepareForSend,
  statusFromCode,
} from "./send.rules.ts";

type Obj = Record<string, unknown>;

const payload = {
  ide: { cUF: 35, natOp: "Venda" },
  dest: { CPF: "52998224725", xNome: "Maria" },
  det: [{ prod: { xProd: "Camiseta" } }, { prod: { xProd: "Boné" } }],
};

const info = {
  model: "nfe" as const,
  environment: "production" as const,
  series: 1,
  number: 1049,
  issuedAt: new Date("2026-12-11T15:30:00Z"),
  randomCode: "12345678",
};

describe("prepareForSend", () => {
  it("preenche número, série, data de Brasília e ambiente", () => {
    const ide = prepareForSend(payload, info).ide as Obj;

    expect(ide).toMatchObject({ nNF: 1049, serie: 1, cNF: "12345678", tpAmb: 1, dhEmi: "2026-12-11T12:30:00-03:00" });
    expect(ide.natOp).toBe("Venda");
  });

  it("produção mantém o nome do cliente", () => {
    expect((prepareForSend(payload, info).dest as Obj).xNome).toBe("Maria");
  });

  it("teste (homologação) troca o nome do cliente como a SEFAZ exige", () => {
    const prepared = prepareForSend(payload, { ...info, environment: "homologation" });

    expect((prepared.dest as Obj).xNome).toBe(HOMOLOGATION_NAME);
    expect((prepared.ide as Obj).tpAmb).toBe(2);
    expect(((prepared.det as Obj[])[0].prod as Obj).xProd).toBe("Camiseta");
  });

  it("NFC-e de teste troca a descrição do primeiro item", () => {
    const prepared = prepareForSend(payload, { ...info, model: "nfce", environment: "homologation" });
    const det = prepared.det as Obj[];

    expect((det[0].prod as Obj).xProd).toBe(HOMOLOGATION_ITEM);
    expect((det[1].prod as Obj).xProd).toBe("Boné");
  });

  it("não altera a nota original", () => {
    prepareForSend(payload, { ...info, environment: "homologation" });
    expect(payload.dest.xNome).toBe("Maria");
  });
});

describe("códigos", () => {
  it("código aleatório tem 8 números e nunca é igual ao número da nota", () => {
    const values = [0.0000001, 0.5];
    let index = 0;
    const code = buildRandomCode(1, () => values[index++]);

    expect(code).toHaveLength(8);
    expect(code).not.toBe("00000001");
  });

  it("data no horário de Brasília", () => {
    expect(formatBrasiliaDate(new Date("2026-01-01T02:00:00Z"))).toBe("2025-12-31T23:00:00-03:00");
  });

  it("entende a resposta da SEFAZ", () => {
    expect(statusFromCode("100")).toBe("authorized");
    expect(statusFromCode("150")).toBe("authorized");
    expect(statusFromCode("302")).toBe("denied");
    expect(statusFromCode("135")).toBe("cancelled");
    expect(statusFromCode("")).toBe("processing");
    expect(statusFromCode("539")).toBe("rejected");
    expect(isCancelAccepted("135")).toBe(true);
    expect(isCancelAccepted("573")).toBe(false);
  });

  it("justificativa do cancelamento precisa de 15 caracteres", () => {
    expect(normalizeCancelReason("  curto ")).toBeNull();
    expect(normalizeCancelReason("Cliente  desistiu da compra")).toBe("Cliente desistiu da compra");
  });
});

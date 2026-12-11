import { describe, expect, it } from "vitest";

import { buildFiscalProfile, environmentToTpAmb, parseNumbering, pickEmitterRef } from "./dotcompany.profile.ts";

import type { IssuerOptions } from "../provider.types.ts";

const emit = {
  CNPJ: "12345678000195",
  xNome: "LOJA EXEMPLO LTDA",
  xFant: "Loja Exemplo",
  IE: "123456789",
  CRT: 1,
  enderEmit: { xLgr: "Rua A", nro: "10", xBairro: "Centro", cMun: "3550308", xMun: "São Paulo", UF: "SP", CEP: "01001000", fone: "11999998888" },
};

const options: IssuerOptions = { environment: "production", nfeSeries: 1, nfceSeries: 2, nextNumbers: { nfe: 1049, nfce: 1 } };

describe("buildFiscalProfile", () => {
  it("leva endereço, IE, regime e série", () => {
    const body = buildFiscalProfile(emit, options);
    expect(body).toMatchObject({
      razao_social: "LOJA EXEMPLO LTDA",
      inscricao_estadual: "123456789",
      logradouro: "Rua A",
      cidade: "São Paulo",
      uf: "SP",
      cep: "01001000",
      telefone: "11999998888",
      crt: "1",
      regime_tributario: "SIMPLES",
      serie_nfe: "1",
      serie_nfce: "2",
    });
    expect(body).not.toHaveProperty("complemento");
  });

  it("empresa sem IE vai como ISENTO; regime normal não manda regime", () => {
    const body = buildFiscalProfile({ ...emit, IE: "", CRT: 3 }, options);
    expect(body.inscricao_estadual).toBe("ISENTO");
    expect(body).not.toHaveProperty("regime_tributario");
  });

  it("MEI vai com regime MEI", () => {
    expect(buildFiscalProfile({ ...emit, CRT: 4 }, options).regime_tributario).toBe("MEI");
  });

  it("avança a numeração para continuar do Bling", () => {
    const current = [{ model: "55" as const, series: "1", nextNumber: 1 }];
    const body = buildFiscalProfile(emit, options, current);
    expect(body.proximo_numero_nfe).toBe(1049);
    expect(body.confirmar_salto_numeracao).toBe(true);
  });

  it("nunca volta a numeração", () => {
    const current = [
      { model: "55" as const, series: "1", nextNumber: 1060 },
      { model: "65" as const, series: "2", nextNumber: 5 },
    ];
    const body = buildFiscalProfile(emit, options, current);
    expect(body).not.toHaveProperty("proximo_numero_nfe");
    expect(body).not.toHaveProperty("proximo_numero_nfce");
    expect(body).not.toHaveProperty("confirmar_salto_numeracao");
  });

  it("sem números pedidos, não mexe na numeração", () => {
    expect(buildFiscalProfile(emit, { ...options, nextNumbers: null })).not.toHaveProperty("proximo_numero_nfe");
  });
});

describe("leitura das respostas", () => {
  it("lê a numeração atual", () => {
    const response = { numeracao: [{ modelo: "55", serie: "1", proximo_numero: 12 }, { modelo: "57", serie: "1", proximo_numero: 3 }] };
    expect(parseNumbering(response)).toEqual([{ model: "55", series: "1", nextNumber: 12 }]);
    expect(parseNumbering(null)).toEqual([]);
  });

  it("escolhe o emissor padrão ou o único", () => {
    expect(pickEmitterRef({ emissores: [{ cnpj: "1", padrao: false }, { cnpj: "2", padrao: true }] })).toBe("2");
    expect(pickEmitterRef({ emissores: [{ cnpj: "9", padrao: false }] })).toBe("9");
    expect(pickEmitterRef({ emissores: [{ cnpj: "1" }, { cnpj: "2" }] })).toBeNull();
    expect(pickEmitterRef({ emissores: [] })).toBeNull();
  });

  it("ambiente: produção 1, teste 2", () => {
    expect(environmentToTpAmb("production")).toBe(1);
    expect(environmentToTpAmb("homologation")).toBe(2);
  });
});

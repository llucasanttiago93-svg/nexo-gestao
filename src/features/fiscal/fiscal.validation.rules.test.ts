import { describe, expect, it } from "vitest";

import { sampleDraftInput } from "@/features/fiscal/fiscal.test-data";
import { getDraftProblems, getDraftWarnings } from "@/features/fiscal/fiscal.validation.rules";

describe("getDraftProblems", () => {
  it("venda completa pode ser enviada", () => {
    expect(getDraftProblems(sampleDraftInput())).toEqual([]);
  });

  it("aponta NCM faltando pelo nome do produto", () => {
    const input = sampleDraftInput();
    input.items[0].ncm = null;
    expect(getDraftProblems(input)).toContain('Falta o NCM do produto "Camiseta" (cadastro do produto).');
  });

  it("NF-e sem cliente não pode", () => {
    expect(getDraftProblems(sampleDraftInput({ recipient: null }))).toContain(
      "A NF-e precisa de um cliente. Escolha o cliente no pedido.",
    );
  });

  it("NFC-e sem cliente pode", () => {
    expect(getDraftProblems(sampleDraftInput({ model: "nfce", recipient: null, presence: "in_person" }))).toEqual([]);
  });

  it("aponta endereço incompleto e CNPJ errado da empresa", () => {
    const input = sampleDraftInput();
    input.issuer.cnpj = "123";
    input.issuer.address.cityCode = "";
    const problems = getDraftProblems(input);

    expect(problems).toContain("O CNPJ da empresa está vazio ou errado (Notas fiscais › Configurar nota fiscal, etapa 1).");
    expect(problems).toContain("Endereço da empresa incompleto: cidade (preencha pelo CEP) (Notas fiscais › Configurar nota fiscal, etapa 1).");
  });

  it("regime normal precisa da alíquota de ICMS", () => {
    const input = sampleDraftInput();
    input.issuer.regime = "real";
    input.issuer.icmsRate = 0;
    expect(getDraftProblems(input)).toContain("Informe a alíquota de ICMS da empresa (Notas fiscais › Configurar nota fiscal, etapa 2).");
  });

  it("marketplace precisa do marketplace e do nome da loja", () => {
    expect(getDraftProblems(sampleDraftInput({ presence: "marketplace" }))).toContain("Escolha o marketplace da venda.");
  });
});

describe("getDraftWarnings", () => {
  it("avisa sobre DIFAL no regime normal para consumidor de outro estado", () => {
    const input = sampleDraftInput();
    input.issuer.regime = "presumido";
    expect(getDraftWarnings(input)[0]).toContain("DIFAL");
  });

  it("no Simples não avisa", () => {
    expect(getDraftWarnings(sampleDraftInput())).toEqual([]);
  });
});

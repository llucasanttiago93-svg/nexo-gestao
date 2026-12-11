import { describe, expect, it } from "vitest";

import { detectDocument, digitsOnly, formatDocument, isValidCnpj, isValidCpf } from "@/utils/documents";

describe("CPF e CNPJ", () => {
  it("aceita CPF válido, com ou sem pontuação", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("52998224725")).toBe(true);
  });

  it("recusa CPF com dígito errado ou repetido", () => {
    expect(isValidCpf("529.982.247-26")).toBe(false);
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("123")).toBe(false);
  });

  it("aceita CNPJ válido e recusa inválido", () => {
    expect(isValidCnpj("11.222.333/0001-81")).toBe(true);
    expect(isValidCnpj("11.222.333/0001-82")).toBe(false);
    expect(isValidCnpj("00.000.000/0000-00")).toBe(false);
  });

  it("descobre se é CPF ou CNPJ", () => {
    expect(detectDocument("52998224725")).toBe("cpf");
    expect(detectDocument("11222333000181")).toBe("cnpj");
    expect(detectDocument("abc")).toBeNull();
    expect(detectDocument(null)).toBeNull();
  });

  it("formata para leitura", () => {
    expect(formatDocument("52998224725")).toBe("529.982.247-25");
    expect(formatDocument("11222333000181")).toBe("11.222.333/0001-81");
    expect(digitsOnly("11.222.333/0001-81")).toBe("11222333000181");
  });
});

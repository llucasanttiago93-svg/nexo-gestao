import { describe, expect, it } from "vitest";

import { buildPixPayload, crc16, normalizePixKey } from "@/utils/pix";

describe("chave PIX", () => {
  it("reconhece cada tipo de chave", () => {
    expect(normalizePixKey("123.456.789-09")).toEqual({ kind: "cpf", key: "12345678909" });
    expect(normalizePixKey("12.345.678/0001-90")).toEqual({ kind: "cnpj", key: "12345678000190" });
    expect(normalizePixKey("+55 (11) 99999-8888")).toEqual({ kind: "phone", key: "+5511999998888" });
    expect(normalizePixKey(" Loja@Email.com ")).toEqual({ kind: "email", key: "loja@email.com" });
    expect(normalizePixKey("123E4567-E12B-12D1-A456-426655440000")).toEqual({
      kind: "random",
      key: "123e4567-e12b-12d1-a456-426655440000",
    });
  });

  it("recusa chave que não é de nenhum tipo", () => {
    expect(normalizePixKey("")).toBeNull();
    expect(normalizePixKey("12345")).toBeNull();
    expect(normalizePixKey("email@semponto")).toBeNull();
    expect(normalizePixKey("+55 11")).toBeNull();
  });
});

describe("PIX copia e cola", () => {
  it("calcula o CRC do jeito do Banco Central", () => {
    // Exemplo do manual do BR Code do Banco Central.
    const body =
      "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-426655440000" +
      "5204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304";
    expect(crc16(body)).toBe("1D3D");
  });

  it("monta o código com valor, nome sem acento e identificação", () => {
    const payload = buildPixPayload({
      key: "loja@email.com",
      receiverName: "Padaria São João",
      receiverCity: "Ribeirão Preto",
      amount: 25.5,
      reference: "Pedido #12",
    });

    expect(payload).toContain("0014br.gov.bcb.pix0114loja@email.com");
    expect(payload).toContain("540525.50");
    expect(payload).toContain("5916PADARIA SAO JOAO");
    expect(payload).toContain("6014RIBEIRAO PRETO");
    expect(payload).toContain("62120508Pedido12");
    expect(payload.slice(-4)).toBe(crc16(payload.slice(0, -4)));
  });

  it("sem valor, deixa quem paga digitar", () => {
    const payload = buildPixPayload({ key: "12345678909", receiverName: "A", receiverCity: "B" });
    expect(payload).not.toContain("5404");
    expect(payload).toContain("0503***");
  });
});

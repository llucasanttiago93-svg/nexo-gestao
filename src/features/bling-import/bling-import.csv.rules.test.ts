import { describe, expect, it } from "vitest";

import { mapPaymentMethod, parseBlingDate, parseBlingNumber, toRecords } from "@/features/bling-import/bling-import.csv.rules";

describe("toRecords", () => {
  it("usa o cabeçalho sem acento e tira tabs e espaços", () => {
    expect(toRecords([["Código", "Descrição"], ["\tABC ", " Shampoo "]])).toEqual([{ codigo: "ABC", descricao: "Shampoo" }]);
    expect(toRecords([])).toEqual([]);
  });
});

describe("parseBlingNumber e parseBlingDate", () => {
  it("entende o formato do Bling", () => {
    expect(parseBlingNumber("1.234,5600")).toBe(1234.56);
    expect(parseBlingNumber("10%")).toBe(10);
    expect(parseBlingNumber("")).toBe(0);
    expect(parseBlingNumber("abc")).toBe(0);
    expect(parseBlingDate("21/07/2022")).toBe("2022-07-21");
    expect(parseBlingDate("")).toBe("");
  });
});

describe("mapPaymentMethod", () => {
  it("traduz as formas de pagamento", () => {
    expect(mapPaymentMethod("Pix - Inter")).toBe("pix");
    expect(mapPaymentMethod("Crédito Maquina Visa/Mastercard 2x")).toBe("credit_card");
    expect(mapPaymentMethod("Débito Maquina Elo")).toBe("debit_card");
    expect(mapPaymentMethod("Fiado (Prazo)")).toBe("on_account");
    expect(mapPaymentMethod("Pagamento à Prazo ")).toBe("on_account");
    expect(mapPaymentMethod("Boleto Bancário")).toBe("boleto");
    expect(mapPaymentMethod("Dinheiro")).toBe("cash");
    expect(mapPaymentMethod("Amostra/Bonificação Tiktok")).toBe("other");
    expect(mapPaymentMethod("")).toBe("");
  });
});

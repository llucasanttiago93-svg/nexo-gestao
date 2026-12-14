import { describe, expect, it } from "vitest";

import { findInvoiceNumbering, parseInvoiceKey } from "@/features/bling-import/bling-import.invoices.rules";

const key = (issuer: string, series: number, number: number) =>
  `352612${issuer}55${String(series).padStart(3, "0")}${String(number).padStart(9, "0")}1123456789-nfe.xml`;

describe("notas do backup", () => {
  it("lê CNPJ, série e número da chave de acesso", () => {
    expect(parseInvoiceKey(key("27121703000124", 1, 1048))).toEqual({ issuer: "27121703000124", model: "55", series: 1, number: 1048 });
    expect(parseInvoiceKey("leiame.txt")).toBeNull();
  });

  it("acha a última nota da empresa, ignorando notas de fornecedores", () => {
    const names = [key("11111111000111", 1, 1047), key("11111111000111", 1, 1048), key("22222222000122", 1, 40205)];
    expect(findInvoiceNumbering(names)).toEqual({ series: 1, lastNumber: 1048, count: 2 });
  });

  it("sem notas, não sugere numeração", () => {
    expect(findInvoiceNumbering([])).toBeNull();
  });
});

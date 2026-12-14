import { describe, expect, it } from "vitest";

import { parseCsv, toCsv } from "@/utils/csv";

describe("parseCsv", () => {
  it("lê ponto e vírgula com aspas e acentos", () => {
    const text = '\uFEFFCódigo;Descrição;Preço\r\nA1;"Camisa ""polo""; azul";49,90\r\n\r\nB2;Calça;99\r\n';
    expect(parseCsv(text)).toEqual([
      ["Código", "Descrição", "Preço"],
      ["A1", 'Camisa "polo"; azul', "49,90"],
      ["B2", "Calça", "99"],
    ]);
  });

  it("detecta vírgula e quebra de linha dentro de aspas", () => {
    expect(parseCsv('sku,nome\nX,"linha 1\nlinha 2"')).toEqual([["sku", "nome"], ["X", "linha 1\nlinha 2"]]);
  });

  it("lê de volta o que o toCsv escreve", () => {
    const rows = [["a", 'b;"c"'], ["1", "2"]];
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });
});

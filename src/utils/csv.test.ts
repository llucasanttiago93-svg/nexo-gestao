import { describe, expect, it } from "vitest";

import { toCsv } from "@/utils/csv";

describe("toCsv", () => {
  it("separa por ponto e vírgula e usa vírgula decimal", () => {
    expect(toCsv([["Produto", "Total"], ["Camisa", 10.5]])).toBe("Produto;Total\r\nCamisa;10,5");
  });

  it("coloca aspas quando o texto tem separador ou aspas", () => {
    expect(toCsv([['Camisa "P"; azul']])).toBe('"Camisa ""P""; azul"');
  });

  it("deixa vazio o que não tem valor", () => {
    expect(toCsv([["a", null, undefined]])).toBe("a;;");
  });
});

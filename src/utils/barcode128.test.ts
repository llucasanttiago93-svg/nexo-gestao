import { describe, expect, it } from "vitest";

import { CODE128_PATTERNS, barcode128Svg, canEncode128, encode128Values, encode128Widths } from "@/utils/barcode128";

describe("Code 128", () => {
  it("todos os padrões têm 11 módulos (o de fim tem 13)", () => {
    expect(CODE128_PATTERNS).toHaveLength(107);
    CODE128_PATTERNS.forEach((pattern, index) => {
      const sum = [...pattern].reduce((total, digit) => total + Number(digit), 0);
      expect(sum).toBe(index === 106 ? 13 : 11);
    });
  });

  it("calcula o dígito verificador", () => {
    // 104 + 48·1 + 42·2 + 42·3 + 17·4 + 18·5 + 19·6 + 35·7 = 879; 879 mod 103 = 55.
    expect(encode128Values("PJJ123C")).toEqual([104, 48, 42, 42, 17, 18, 19, 35, 55, 106]);
  });

  it("gera larguras e SVG", () => {
    const widths = encode128Widths("A1");
    expect(widths.reduce((a, b) => a + b, 0)).toBe(11 * 4 + 13);
    expect(barcode128Svg("A1")).toContain("<rect");
  });

  it("recusa acento e vazio", () => {
    expect(canEncode128("Ação")).toBe(false);
    expect(canEncode128("")).toBe(false);
    expect(() => encode128Values("ç")).toThrow();
  });
});

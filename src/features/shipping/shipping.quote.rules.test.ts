import { describe, expect, it } from "vitest";

import { cartQuoteKey, getCartQuoteProblem, toPackageItems } from "@/features/shipping/shipping.quote.rules";

describe("cotação do carrinho", () => {
  it("pede produtos e um CEP com 8 números", () => {
    expect(getCartQuoteProblem("01001-000", [])).toBe("Adicione os produtos para calcular o frete.");
    expect(getCartQuoteProblem("0100", [{ productId: "a", quantity: 1 }])).toBe("Informe o CEP de entrega (8 números).");
    expect(getCartQuoteProblem("01001-000", [{ productId: "a", quantity: 1 }])).toBeNull();
  });

  it("monta os itens do pacote com o peso e as medidas de cada produto", () => {
    const sizes = new Map([["a", { weightKg: 0.1, widthCm: 12, heightCm: 7, lengthCm: 16 }]]);
    expect(toPackageItems([{ productId: "a", quantity: 2 }, { productId: "b", quantity: 1 }], sizes)).toEqual([
      { quantity: 2, weightKg: 0.1, widthCm: 12, heightCm: 7, lengthCm: 16 },
      { quantity: 1, weightKg: 0, widthCm: 0, heightCm: 0, lengthCm: 0 },
    ]);
  });

  it("a chave muda com o CEP ou o carrinho, não com a ordem dos itens", () => {
    const a = { productId: "a", quantity: 1 };
    const b = { productId: "b", quantity: 2 };
    expect(cartQuoteKey("01001-000", [a, b])).toBe(cartQuoteKey("01001000", [b, a]));
    expect(cartQuoteKey("01001-000", [a])).not.toBe(cartQuoteKey("01001-000", [{ ...a, quantity: 2 }]));
    expect(cartQuoteKey("01001-000", [a])).not.toBe(cartQuoteKey("02002-000", [a]));
  });
});

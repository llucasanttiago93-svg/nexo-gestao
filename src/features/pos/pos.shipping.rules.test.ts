import { describe, expect, it } from "vitest";

import { buildShippingDetails, kindFor, resolveShippingValue, restoreShipping, shippingModeFor } from "@/features/pos/pos.shipping.rules";

const size = { weightKg: 0.5, widthCm: 11, heightCm: 2, lengthCm: 16 };
const sedex = { serviceCode: "03220", serviceName: "SEDEX", size };

describe("frete do PDV", () => {
  it("sem frete é sempre zero; valor nunca negativo", () => {
    expect(resolveShippingValue("none", 20)).toBe(0);
    expect(resolveShippingValue("own_courier", 8.5)).toBe(8.5);
    expect(resolveShippingValue("manual", -3)).toBe(0);
  });

  it("guarda serviço e caixa só nos Correios", () => {
    expect(buildShippingDetails("correios", sedex)).toEqual({ mode: "correios", serviceCode: "03220", serviceName: "SEDEX", ...size });
    expect(buildShippingDetails("own_courier", sedex).serviceCode).toBeNull();
    expect(buildShippingDetails("own_courier", sedex).weightKg).toBeNull();
  });

  it("valor digitado: vazio é sem frete, com valor é frete com valor", () => {
    expect(shippingModeFor("typed", 0)).toBe("none");
    expect(shippingModeFor("typed", 12)).toBe("manual");
    expect(shippingModeFor("correios", 0)).toBe("correios");
    expect(shippingModeFor("own_courier", 10)).toBe("own_courier");
  });

  it("pedido reaberto mostra o tipo certo de frete", () => {
    expect(kindFor("none")).toBe("typed");
    expect(kindFor("manual")).toBe("typed");
    expect(kindFor("correios")).toBe("correios");
    expect(kindFor("own_courier")).toBe("own_courier");
  });

  it("pedido reaberto volta o frete que tinha", () => {
    expect(restoreShipping(buildShippingDetails("correios", sedex), 25)).toEqual({ mode: "correios", correios: sedex });
    expect(restoreShipping(null, 15)).toEqual({ mode: "manual", correios: null });
    expect(restoreShipping(undefined, 0)).toEqual({ mode: "none", correios: null });
  });
});

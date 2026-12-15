import { describe, expect, it } from "vitest";

import { findPageParent } from "@/app/page-parents";

describe("findPageParent", () => {
  it("telas de dentro voltam para a tela principal", () => {
    expect(findPageParent("/settings/shipping")).toEqual({ to: "/settings", label: "Configurações" });
    expect(findPageParent("/orders/new")).toEqual({ to: "/orders", label: "Pedidos" });
    expect(findPageParent("/orders/41e1d865")).toEqual({ to: "/orders", label: "Pedidos" });
    expect(findPageParent("/products/abc/edit")).toEqual({ to: "/products", label: "Produtos" });
  });

  it("telas principais do menu não têm voltar", () => {
    expect(findPageParent("/orders")).toBeNull();
    expect(findPageParent("/settings")).toBeNull();
    expect(findPageParent("/dashboard")).toBeNull();
  });
});

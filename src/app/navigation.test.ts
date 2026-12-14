import { describe, expect, it } from "vitest";

import { findActivePath } from "@/app/navigation";

const PATHS = ["/products", "/products/categories", "/pos", "/pos/sessions", "/purchases", "/purchases/reorder"];

describe("findActivePath", () => {
  it("destaca o item mais específico", () => {
    expect(findActivePath("/products/categories", PATHS)).toBe("/products/categories");
    expect(findActivePath("/pos/sessions", PATHS)).toBe("/pos/sessions");
  });

  it("páginas internas destacam o item pai", () => {
    expect(findActivePath("/products/abc/edit", PATHS)).toBe("/products");
    expect(findActivePath("/purchases/123", PATHS)).toBe("/purchases");
  });

  it("não confunde caminhos com o mesmo começo", () => {
    expect(findActivePath("/possible", PATHS)).toBeNull();
  });
});

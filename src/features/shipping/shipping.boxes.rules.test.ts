import { describe, expect, it } from "vitest";

import { contentWeight, fitsInBox, getBoxProblem, hasBoxChanges, hasItemSizes, packageForBox, pickBox } from "@/features/shipping/shipping.boxes.rules";

const small = { id: "p", name: "Pequena", lengthCm: 20, widthCm: 15, heightCm: 5, weightKg: 0.05 };
const medium = { id: "m", name: "Média", lengthCm: 30, widthCm: 20, heightCm: 15, weightKg: 0.12 };
const large = { id: "g", name: "Grande", lengthCm: 50, widthCm: 40, heightCm: 30, weightKg: 0.3 };

const shirt = { quantity: 1, weightKg: 0.2, lengthCm: 18, widthCm: 14, heightCm: 3 };

describe("caixas de envio", () => {
  it("sabe se os produtos têm medidas e soma o peso (ou usa o padrão)", () => {
    expect(hasItemSizes([shirt])).toBe(true);
    expect(hasItemSizes([{ ...shirt, heightCm: 0 }])).toBe(false);
    expect(hasItemSizes([])).toBe(false);
    expect(contentWeight([{ ...shirt, quantity: 3 }], 0.3)).toBe(0.6);
    expect(contentWeight([{ ...shirt, weightKg: 0 }], 0.3)).toBe(0.3);
  });

  it("produto cabe virado: confere os lados do maior para o menor", () => {
    expect(fitsInBox([{ ...shirt, lengthCm: 3, heightCm: 18 }], small)).toBe(true);
    expect(fitsInBox([{ ...shirt, lengthCm: 25 }], small)).toBe(false);
  });

  it("volume total precisa caber", () => {
    expect(fitsInBox([{ ...shirt, quantity: 1 }], small)).toBe(true);
    expect(fitsInBox([{ ...shirt, quantity: 3 }], small)).toBe(false);
  });

  it("sugere a menor caixa onde tudo cabe, em qualquer ordem de cadastro", () => {
    expect(pickBox([shirt], [large, medium, small])?.id).toBe("p");
    expect(pickBox([{ ...shirt, quantity: 3 }], [large, small, medium])?.id).toBe("m");
    expect(pickBox([{ ...shirt, lengthCm: 60 }], [small, medium, large])).toBeNull();
    expect(pickBox([{ ...shirt, widthCm: 0 }], [small])).toBeNull();
  });

  it("pacote da caixa: medidas dela e peso dos produtos + caixa vazia", () => {
    expect(packageForBox(medium, 0.6)).toEqual({ lengthCm: 30, widthCm: 20, heightCm: 15, weightKg: 0.72 });
  });

  it("confere a caixa cadastrada", () => {
    const draft = { ...small, id: null };
    expect(getBoxProblem(draft)).toBeNull();
    expect(getBoxProblem({ ...draft, name: " " })).toContain("nome");
    expect(getBoxProblem({ ...draft, heightCm: 0 })).toContain("três medidas");
    expect(getBoxProblem({ ...draft, lengthCm: 120 })).toContain("100 cm");
    expect(getBoxProblem({ ...draft, weightKg: -1 })).toContain("vazia");
  });
});

describe("hasBoxChanges", () => {
  it("sem mudança não há o que salvar; nova, alterada ou removida conta como mudança", () => {
    expect(hasBoxChanges([], [])).toBe(false);
    expect(hasBoxChanges([small], [{ ...small }])).toBe(false);
    expect(hasBoxChanges([small], [{ ...small, name: "Mini" }])).toBe(true);
    expect(hasBoxChanges([small], [])).toBe(true);
    expect(hasBoxChanges([], [{ ...small, id: null }])).toBe(true);
  });
});

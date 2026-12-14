import { describe, expect, it } from "vitest";

import { addKitItem, countAvailableKits, getKitProblem } from "@/features/products/products.kit.rules";

const shampoo = { componentId: "s", name: "Shampoo", stock: 10, quantity: 1 };
const mask = { componentId: "m", name: "Máscara", stock: 7, quantity: 2 };

describe("kits", () => {
  it("soma a quantidade quando o item já está no kit", () => {
    expect(addKitItem([shampoo], { ...shampoo, quantity: 2 })).toEqual([{ ...shampoo, quantity: 3 }]);
    expect(addKitItem([shampoo], mask)).toHaveLength(2);
  });

  it("calcula quantos kits dá para montar pelo item que acaba primeiro", () => {
    expect(countAvailableKits([shampoo, mask])).toBe(3);
    expect(countAvailableKits([])).toBe(0);
  });

  it("recusa quantidade zero ou quebrada", () => {
    expect(getKitProblem([{ ...shampoo, quantity: 0 }])).not.toBeNull();
    expect(getKitProblem([{ ...shampoo, quantity: 1.5 }])).not.toBeNull();
    expect(getKitProblem([shampoo, mask])).toBeNull();
  });
});

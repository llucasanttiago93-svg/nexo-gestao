import { describe, expect, it } from "vitest";

import { getMemberDisplayName, getRoleLabel } from "@/features/users/users.constants";

describe("nome do membro", () => {
  it("marca o próprio usuário", () => {
    expect(getMemberDisplayName("Ana", true)).toBe("Ana (você)");
    expect(getMemberDisplayName(null, true)).toBe("Você");
  });

  it("usa um texto padrão quando não há nome", () => {
    expect(getMemberDisplayName(null, false)).toBe("Usuário sem nome");
  });

  it("traduz o papel", () => {
    expect(getRoleLabel("sales")).toBe("Vendedor");
    expect(getRoleLabel("custom")).toBe("custom");
  });
});

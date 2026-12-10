import { describe, expect, it } from "vitest";

import {
  buildPermissionSet,
  hasPermission,
  UNCONTROLLED_PERMISSIONS,
} from "@/features/permissions/permissions.rules";

describe("hasPermission", () => {
  const sales = buildPermissionSet("sales", [
    { module: "orders", action: "view" },
    { module: "orders", action: "create" },
  ]);

  it("libera o que está no papel", () => {
    expect(hasPermission(sales, "orders.create")).toBe(true);
  });

  it("bloqueia o que não está no papel", () => {
    expect(hasPermission(sales, "finance.view")).toBe(false);
  });

  it("libera tudo para o proprietário", () => {
    expect(hasPermission(buildPermissionSet("owner", []), "finance.pay")).toBe(true);
  });

  it("não bloqueia quando não sabe o papel", () => {
    expect(hasPermission(UNCONTROLLED_PERMISSIONS, "finance.pay")).toBe(true);
  });

  it("libera quando nenhuma permissão é pedida", () => {
    expect(hasPermission(sales, undefined)).toBe(true);
  });
});

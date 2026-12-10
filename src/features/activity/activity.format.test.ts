import { describe, expect, it } from "vitest";

import { describeActivity, describeChangedFields } from "@/features/activity/activity.format";

import type { ActivityEntry } from "@/features/activity/activity.types";

const base: ActivityEntry = {
  id: 1,
  userId: "u1",
  userName: "Ana",
  tableName: "products",
  recordLabel: "Camisa",
  action: "update",
  changedFields: { price: { from: 10, to: 12 }, stock_quantity: { from: 5, to: 3 }, user_id: { from: "a", to: "b" } },
  createdAt: "2026-12-10T10:00:00Z",
};

describe("histórico", () => {
  it("descreve quem fez o quê", () => {
    expect(describeActivity(base)).toBe("Ana alterou produto “Camisa”");
  });

  it("usa 'O sistema' quando não há usuário", () => {
    expect(describeActivity({ ...base, userId: null, userName: null, action: "insert" })).toBe(
      "O sistema criou produto “Camisa”",
    );
  });

  it("lista só os campos conhecidos que mudaram", () => {
    expect(describeChangedFields(base)).toBe("preço, estoque");
  });

  it("não lista campos fora de uma alteração", () => {
    expect(describeChangedFields({ ...base, action: "delete" })).toBeNull();
  });
});

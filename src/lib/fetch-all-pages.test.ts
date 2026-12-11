import { describe, expect, it } from "vitest";

import { DATABASE_PAGE_SIZE, fetchAllPages } from "@/lib/fetch-all-pages";

describe("busca em partes", () => {
  it("junta as páginas até vir uma incompleta", async () => {
    const total = DATABASE_PAGE_SIZE * 2 + 5;
    const calls: number[] = [];
    const rows = await fetchAllPages(async (from, to) => {
      calls.push(from);
      const size = Math.max(0, Math.min(to + 1, total) - from);
      return { data: Array.from({ length: size }, (_, i) => from + i), error: null };
    }, "erro");

    expect(rows).toHaveLength(total);
    expect(calls).toEqual([0, DATABASE_PAGE_SIZE, DATABASE_PAGE_SIZE * 2]);
  });

  it("para quando o banco dá erro", async () => {
    await expect(
      fetchAllPages(async () => ({ data: null, error: { message: "x" } }), "Não foi possível ler."),
    ).rejects.toThrow();
  });
});

import { describe, expect, it } from "vitest";

import { fetchAllPages, fetchByIds } from "@/lib/fetch-all";

const rows = Array.from({ length: 2500 }, (_, index) => index);
const fakePage = (from: number, to: number) => Promise.resolve({ data: rows.slice(from, to + 1), error: null });

describe("fetchAllPages", () => {
  it("busca além das 1.000 primeiras linhas", async () => {
    const { data, error } = await fetchAllPages(fakePage);
    expect(error).toBeNull();
    expect(data).toHaveLength(2500);
    expect(data[2499]).toBe(2499);
  });

  it("para no erro e devolve o erro", async () => {
    const failing = (from: number) => Promise.resolve(from === 0 ? { data: rows.slice(0, 1000), error: null } : { data: null, error: "falhou" });
    const { data, error } = await fetchAllPages(failing);
    expect(error).toBe("falhou");
    expect(data).toHaveLength(1000);
  });
});

describe("fetchByIds", () => {
  it("divide muitos ids em grupos e junta o resultado", async () => {
    const ids = Array.from({ length: 450 }, (_, index) => `id${index}`);
    const groups: number[] = [];
    const { data } = await fetchByIds(ids, (chunk) => {
      groups.push(chunk.length);
      return Promise.resolve({ data: chunk, error: null });
    });
    expect(groups).toEqual([200, 200, 50]);
    expect(data).toHaveLength(450);
  });

  it("sem ids não consulta nada", async () => {
    const { data } = await fetchByIds([], () => Promise.reject(new Error("não deveria consultar")));
    expect(data).toEqual([]);
  });
});

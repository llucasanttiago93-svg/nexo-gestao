import { describe, expect, it } from "vitest";

import { filterOrderCustomers } from "@/features/orders/orders.customer.rules";

const CUSTOMERS = [
  { id: "1", name: "Maria José", email: null, phone: "(11) 98888-7777", document: "123.456.789-09" },
  { id: "2", name: "João Silva", email: "joao@ex.com", phone: null, document: null },
  { id: "3", name: "Mariana", email: null, phone: "11 3333-2222", document: null },
];

const ids = (term: string) => filterOrderCustomers(CUSTOMERS, term).map((c) => c.id);

describe("filterOrderCustomers", () => {
  it("acha pelo nome sem acento e maiúscula", () => {
    expect(ids("maria")).toEqual(["1", "3"]);
    expect(ids("JOAO")).toEqual(["2"]);
  });

  it("acha pelo telefone e pelo CPF, com ou sem pontuação", () => {
    expect(ids("98888")).toEqual(["1"]);
    expect(ids("123.456")).toEqual(["1"]);
    expect(ids("12345678909")).toEqual(["1"]);
  });

  it("termo vazio não lista ninguém e respeita o limite", () => {
    expect(ids("  ")).toEqual([]);
    expect(filterOrderCustomers(CUSTOMERS, "a", 2)).toHaveLength(2);
  });
});

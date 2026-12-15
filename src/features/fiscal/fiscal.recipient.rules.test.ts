import { describe, expect, it } from "vitest";

import { fillCityFromCep, needsCityCode } from "@/features/fiscal/fiscal.recipient.rules";

import type { FiscalAddress } from "@/features/fiscal/fiscal.draft.types";

const address: FiscalAddress = {
  street: "Rua A", number: "10", complement: "", district: "", cityCode: "",
  city: "São Paulo", state: "SP", zipCode: "01001-000",
};

describe("cidade da nota pelo CEP", () => {
  it("só busca quando falta o código e o CEP está completo", () => {
    expect(needsCityCode(address)).toBe(true);
    expect(needsCityCode({ ...address, cityCode: "3550308" })).toBe(false);
    expect(needsCityCode({ ...address, zipCode: "0100" })).toBe(false);
    expect(needsCityCode(null)).toBe(false);
  });

  it("preenche o código e só completa o que estava vazio", () => {
    const filled = fillCityFromCep(address, {
      street: "Praça da Sé", district: "Sé", city: "São Paulo", state: "SP", cityCode: "3550308",
    });
    expect(filled).toMatchObject({ cityCode: "3550308", street: "Rua A", district: "Sé", city: "São Paulo" });
  });
});

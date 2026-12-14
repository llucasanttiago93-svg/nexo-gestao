import { describe, expect, it } from "vitest";

import { getIntermediaryProblem } from "./intermediary.rules.ts";

const marketplace = { infIntermed: { CNPJ: "03007331000141", idCadIntTran: "loja" } };

describe("nota com marketplace", () => {
  it("bloqueia na Dotcompany, que não envia o intermediador", () => {
    expect(getIntermediaryProblem("dotcompany", marketplace)).toContain("marketplace");
  });

  it("deixa passar na Dados Jah e em nota sem marketplace", () => {
    expect(getIntermediaryProblem("dadosjah", marketplace)).toBeNull();
    expect(getIntermediaryProblem("dotcompany", {})).toBeNull();
  });
});

import { describe, expect, it } from "vitest";

import { NOT_SENT_REASON, isFinal, resultToValues } from "./document.update.rules.ts";
import { emptyResult } from "./send.rules.ts";

describe("resultToValues", () => {
  it("nota autorizada grava chave, protocolo e data", () => {
    const values = resultToValues(
      { ...emptyResult("authorized", "Autorizado"), statusCode: "100", accessKey: "k", protocol: "p", providerId: "x", issuedAt: "2026-12-11T10:00:00-03:00" },
      { provider_id: null, access_key: null },
    );

    expect(values).toMatchObject({ status: "authorized", status_code: "100", access_key: "k", protocol: "p", provider_id: "x", issued_at: "2026-12-11T10:00:00-03:00" });
  });

  it("não encontrada vira erro que permite reenviar", () => {
    expect(resultToValues(emptyResult("not_found"), { provider_id: null, access_key: null })).toMatchObject({
      status: "error",
      status_reason: NOT_SENT_REASON,
    });
  });

  it("não apaga id do provedor nem chave já conhecidos", () => {
    const values = resultToValues({ ...emptyResult("processing"), providerId: "novo" }, { provider_id: "antigo", access_key: "chave" });

    expect(values.provider_id).toBe("antigo");
    expect(values.access_key).toBe("chave");
  });

  it("rejeitada não ganha data de emissão", () => {
    expect(resultToValues(emptyResult("rejected", "x"), { provider_id: null, access_key: null }).issued_at).toBeUndefined();
  });

  it("final = autorizada, denegada ou cancelada", () => {
    expect(isFinal(emptyResult("authorized"))).toBe(true);
    expect(isFinal(emptyResult("denied"))).toBe(true);
    expect(isFinal(emptyResult("rejected"))).toBe(false);
    expect(isFinal(emptyResult("not_found"))).toBe(false);
  });
});

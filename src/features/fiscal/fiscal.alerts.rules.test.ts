import { describe, expect, it } from "vitest";

import { buildFiscalAlerts } from "@/features/fiscal/fiscal.alerts.rules";

const now = new Date("2026-12-11T12:00:00Z");
const none = { rejected: 0, error: 0, stuck: 0 };
const connected = { providerAccount: "Chave terminada em 1234" };

describe("avisos da nota fiscal", () => {
  it("sem provedor conectado não avisa do certificado", () => {
    expect(buildFiscalAlerts({ providerAccount: null, certificateExpiresAt: null }, none, now)).toEqual([]);
  });

  it("avisa certificado vencido e vencendo", () => {
    expect(buildFiscalAlerts({ ...connected, certificateExpiresAt: "2026-12-01" }, none, now)[0].id).toBe("certificate-expired");
    expect(buildFiscalAlerts({ ...connected, certificateExpiresAt: "2026-12-25" }, none, now)[0].id).toBe("certificate-expiring");
    expect(buildFiscalAlerts({ ...connected, certificateExpiresAt: "2027-06-01" }, none, now)).toEqual([]);
  });

  it("conta notas recusadas e paradas", () => {
    const alerts = buildFiscalAlerts({ ...connected, certificateExpiresAt: "2027-06-01" }, { rejected: 1, error: 1, stuck: 1 }, now);
    expect(alerts.map((alert) => alert.id)).toEqual(["documents-problems", "documents-stuck"]);
    expect(alerts[0].text).toContain("2 notas não foram autorizadas");
    expect(alerts[1].text).toContain("1 nota está");
  });
});

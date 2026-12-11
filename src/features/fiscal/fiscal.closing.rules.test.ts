import { describe, expect, it } from "vitest";

import {
  buildClosingCsv,
  getCurrentMonth,
  getMonthRange,
  getXmlFileName,
  summarizeClosing,
  type ClosingDocument,
} from "@/features/fiscal/fiscal.closing.rules";

const doc = (values: Partial<ClosingDocument>): ClosingDocument => ({
  id: "d1",
  model: "nfe",
  series: 1,
  number: 1049,
  status: "authorized",
  total: 100,
  recipientName: "Maria",
  recipientDocument: "123.456.789-09",
  accessKey: "3".repeat(44),
  issuedAt: "2026-12-10T15:00:00Z",
  ...values,
});

describe("fechamento do mês", () => {
  it("calcula o período do mês, virando o ano em dezembro", () => {
    expect(getMonthRange("2026-12")).toEqual({ from: "2026-12-01T00:00:00-03:00", to: "2027-01-01T00:00:00-03:00" });
    expect(getMonthRange("2026-03").to).toBe("2026-04-01T00:00:00-03:00");
  });

  it("usa o horário de Brasília para o mês atual", () => {
    expect(getCurrentMonth(new Date("2027-01-01T02:00:00Z"))).toBe("2026-12");
  });

  it("soma só as autorizadas", () => {
    const summary = summarizeClosing([doc({ total: 100.1 }), doc({ total: 50.2 }), doc({ status: "cancelled", model: "nfce" })]);
    expect(summary).toEqual({ authorizedCount: 2, authorizedTotal: 150.3, cancelledCount: 1, nfeCount: 2, nfceCount: 1 });
  });

  it("monta a planilha para o Excel em português", () => {
    const csv = buildClosingCsv([doc({ recipientName: 'Loja "A"; Filial', total: 1234.5 })]);
    expect(csv.startsWith("\uFEFFTipo;Série")).toBe(true);
    expect(csv).toContain('"Loja ""A""; Filial"');
    expect(csv).toContain("12345678909;1234,50");
  });

  it("separa os XMLs por pasta e marca os cancelados", () => {
    expect(getXmlFileName(doc({}))).toBe(`NF-e/${"3".repeat(44)}.xml`);
    expect(getXmlFileName(doc({ model: "nfce", status: "cancelled", accessKey: null }))).toBe("NFC-e/1-1049-cancelada.xml");
  });
});

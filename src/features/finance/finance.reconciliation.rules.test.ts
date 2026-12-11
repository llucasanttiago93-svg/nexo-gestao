import { describe, expect, it } from "vitest";

import {
  getStatementRange,
  matchStatement,
  parseOfx,
  parseOfxAmount,
  parseOfxDate,
  summarizeReconciliation,
} from "@/features/finance/finance.reconciliation.rules";

const OFX = `OFXHEADER:100
DATA:OFXSGML
<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS>
<BANKTRANLIST>
<STMTTRN>
<TRNTYPE>CREDIT
<DTPOSTED>20261201120000[-3:BRT]
<TRNAMT>150.00
<FITID>A1
<MEMO>PIX RECEBIDO JOAO
</STMTTRN>
<STMTTRN>
<TRNTYPE>DEBIT
<DTPOSTED>20261203
<TRNAMT>-12,90
<FITID>A2
<NAME>TARIFA
</STMTTRN>
<STMTTRN>
<TRNTYPE>OTHER
<DTPOSTED>20261204
<TRNAMT>0
</STMTTRN>
</BANKTRANLIST>
<LEDGERBAL><BALAMT>1234.56<DTASOF>20261205</LEDGERBAL>
</STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`;

describe("leitura do OFX", () => {
  it("lê valores com ponto ou vírgula", () => {
    expect(parseOfxAmount("-12.50")).toBe(-12.5);
    expect(parseOfxAmount("-12,50")).toBe(-12.5);
    expect(parseOfxAmount("1.234,56")).toBe(1234.56);
    expect(parseOfxAmount("abc")).toBeNull();
  });

  it("lê a data com ou sem hora", () => {
    expect(parseOfxDate("20261201120000[-3:BRT]")).toBe("2026-12-01");
    expect(parseOfxDate("x")).toBeNull();
  });

  it("lê as linhas, ignora valor zero e pega o saldo", () => {
    const statement = parseOfx(OFX);
    expect(statement.entries).toEqual([
      { id: "A1", date: "2026-12-01", amount: 150, description: "PIX RECEBIDO JOAO" },
      { id: "A2", date: "2026-12-03", amount: -12.9, description: "TARIFA" },
    ]);
    expect(statement.bankBalance).toBe(1234.56);
  });

  it("arquivo sem lançamentos não quebra", () => {
    expect(parseOfx("qualquer coisa")).toEqual({ entries: [], bankBalance: null });
  });
});

describe("comparação com o caixa", () => {
  const entries = [
    { id: "A", date: "2026-12-01", amount: 100, description: "x" },
    { id: "B", date: "2026-12-02", amount: 100, description: "y" },
    { id: "C", date: "2026-12-02", amount: -30, description: "z" },
  ];

  it("liga pelo valor, tipo e data próxima, usando cada movimentação uma vez", () => {
    const lines = matchStatement(entries, [
      { id: "m1", type: "income", amount: 100, movementDate: "2026-12-03" },
      { id: "m2", type: "income", amount: 30, movementDate: "2026-12-02" },
      { id: "m3", type: "expense", amount: 30, movementDate: "2026-12-10" },
    ]);

    expect(lines.map((line) => line.movementId)).toEqual(["m1", null, null]);
  });

  it("resume o que falta lançar", () => {
    const lines = matchStatement(entries, [
      { id: "m1", type: "income", amount: 100, movementDate: "2026-12-01" },
    ]);

    expect(summarizeReconciliation(lines)).toEqual({
      matched: 1,
      missing: 2,
      missingIncome: 100,
      missingExpense: 30,
    });
  });

  it("período de busca inclui a folga de dias", () => {
    expect(getStatementRange(entries)).toEqual({ startDate: "2026-11-28", endDate: "2026-12-05" });
    expect(getStatementRange([])).toBeNull();
  });
});

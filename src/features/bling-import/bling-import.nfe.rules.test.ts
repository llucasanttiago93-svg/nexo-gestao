import { describe, expect, it } from "vitest";

import { getCancelledKey, getIssuerDocument, parseOwnInvoice } from "@/features/bling-import/bling-import.nfe.rules";

const KEY = "35261227121703000124550010000010481123456789";

const own = `<?xml version="1.0"?><nfeProc><NFe><infNFe Id="NFe${KEY}" versao="4.00">
<ide><mod>55</mod><serie>1</serie><nNF>1048</nNF><dhEmi>2026-12-14T10:30:00-03:00</dhEmi></ide>
<emit><CNPJ>27121703000124</CNPJ><xNome>Loja</xNome></emit>
<dest><CPF>52998224725</CPF><xNome>Ana &amp; Cia</xNome></dest>
<det nItem="1"><prod><cProd>S1</cProd><xProd>Shampoo</xProd><NCM>33051000</NCM><CFOP>5102</CFOP><qCom>2.0000</qCom><vUnCom>50.00</vUnCom><vProd>100.00</vProd></prod></det>
<total><ICMSTot><vNF>100.00</vNF></ICMSTot></total></infNFe></NFe>
<protNFe><infProt><nProt>135260000000001</nProt></infProt></protNFe></nfeProc>`;

const cancel = `<procEventoNFe><evento><infEvento><chNFe>${KEY}</chNFe><tpEvento>110111</tpEvento></infEvento></evento></procEventoNFe>`;

describe("notas do backup do Bling", () => {
  it("lê número, série, cliente, valor, itens e protocolo da nota da empresa", () => {
    const invoice = parseOwnInvoice(own)!;
    expect(invoice).toMatchObject({
      ref: `nfe:${KEY}`, key: KEY, model: "nfe", series: 1, number: 1048, total: 100,
      recipientName: "Ana & Cia", recipientDocument: "52998224725", protocol: "135260000000001", cancelled: false,
    });
    expect(invoice.lines).toEqual([{ cProd: "S1", xProd: "Shampoo", NCM: "33051000", CFOP: "5102", qCom: 2, vUnCom: 50, vProd: 100 }]);
    expect(getIssuerDocument(own)).toBe("27121703000124");
  });

  it("reconhece o arquivo de cancelamento e a nota que ele cancela", () => {
    expect(getCancelledKey(cancel)).toBe(KEY);
    expect(getCancelledKey(own)).toBeNull();
  });

  it("arquivo que não é nota fica de fora", () => {
    expect(parseOwnInvoice("<html></html>")).toBeNull();
  });
});

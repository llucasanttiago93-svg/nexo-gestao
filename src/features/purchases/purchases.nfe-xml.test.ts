import { describe, expect, it } from "vitest";

import { parseNfeXml } from "@/features/purchases/purchases.nfe-xml";

const XML = `<?xml version="1.0"?><nfeProc><NFe><infNFe Id="NFe123" versao="4.00">
<ide><nNF>1048</nNF><dhEmi>2026-12-10T10:00:00-03:00</dhEmi></ide>
<emit><CNPJ>11222333000181</CNPJ><xNome>Distribuidora A &amp; B Ltda</xNome><xFant>Dist AB</xFant>
<enderEmit><xLgr>Rua X</xLgr><nro>100</nro><xBairro>Centro</xBairro><xMun>Goiânia</xMun><UF>GO</UF><CEP>74000000</CEP><fone>6233330000</fone></enderEmit></emit>
<det nItem="1"><prod><cProd>ABC-1</cProd><cEAN>7891234567895</cEAN><xProd>Shampoo 300ml</xProd><NCM>33051000</NCM><uCom>un</uCom><qCom>10.0000</qCom><vUnCom>12.00</vUnCom><vProd>120.00</vProd><vFrete>10.00</vFrete><vDesc>5.00</vDesc></prod>
<imposto><ICMS><ICMS10><vICMSST>8.00</vICMSST></ICMS10></ICMS><IPI><IPITrib><vIPI>7.00</vIPI></IPITrib></IPI></imposto></det>
<det nItem="2"><prod><cProd>XYZ</cProd><cEAN>SEM GTIN</cEAN><xProd>Condicionador</xProd><NCM>33059000</NCM><CEST>2003800</CEST><uCom>CX</uCom><qCom>2</qCom><vUnCom>30</vUnCom><vProd>60.00</vProd></prod><imposto></imposto></det>
<total><ICMSTot><vNF>200.00</vNF></ICMSTot></total>
<cobr><dup><nDup>001</nDup><dVenc>2027-01-10</dVenc><vDup>100.00</vDup></dup><dup><nDup>002</nDup><dVenc>2027-02-10</dVenc><vDup>100.00</vDup></dup></cobr>
</infNFe></NFe></nfeProc>`;

describe("parseNfeXml", () => {
  const invoice = parseNfeXml(XML);

  it("lê cabeçalho, fornecedor e parcelas", () => {
    expect(invoice).toMatchObject({ number: "1048", issueDate: "2026-12-10", total: 200 });
    expect(invoice.supplier).toMatchObject({ document: "11222333000181", name: "Distribuidora A & B Ltda", city: "Goiânia", state: "GO" });
    expect(invoice.dueDates).toEqual(["2027-01-10", "2027-02-10"]);
  });

  it("calcula o custo real por unidade (frete, IPI, ST, menos desconto)", () => {
    // (120 + 10 - 5 + 7 + 8) / 10 = 14
    expect(invoice.items[0]).toMatchObject({ code: "ABC-1", barcode: "7891234567895", unit: "UN", quantity: 10, unitCost: 14 });
    expect(invoice.items[1]).toMatchObject({ barcode: null, cest: "2003800", unitCost: 30, quantity: 2 });
  });

  it("recusa arquivo que não é NF-e", () => {
    expect(() => parseNfeXml("<html></html>")).toThrow("não parece ser o XML");
  });
});

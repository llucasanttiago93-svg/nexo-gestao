// Leitura dos XMLs do nfe.zip do backup do Bling (notas da empresa e de fornecedores). Funções puras.

import type { ImportInvoice } from "@/features/bling-import/bling-import.types";

function block(xml: string, tag: string): string {
  const match = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`).exec(xml);
  return match ? match[1] : "";
}

function blocks(xml: string, tag: string): string[] {
  return [...xml.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "g"))].map((match) => match[1]);
}

function text(xml: string, tag: string): string {
  return block(xml, tag).replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").trim();
}

const number = (value: string) => Number(value) || 0;

/** Chave de acesso (44 números) da nota, pelo atributo Id="NFe..." ou pela tag chNFe. */
export function getInvoiceKey(xml: string): string {
  return /Id="NFe(\d{44})"/.exec(xml)?.[1] ?? text(xml, "chNFe");
}

/** CNPJ de quem emitiu a nota. */
export function getIssuerDocument(xml: string): string {
  const emit = block(xml, "emit");
  return text(emit, "CNPJ") || text(emit, "CPF");
}

/** Arquivo de cancelamento (evento 110111): devolve a chave da nota cancelada; senão, null. */
export function getCancelledKey(xml: string): string | null {
  if (!xml.includes("<tpEvento>110111</tpEvento>")) return null;
  const key = text(xml, "chNFe");
  return key.length === 44 ? key : null;
}

/** Nota emitida pela empresa: o que a tela de notas e o fechamento do mês precisam. */
export function parseOwnInvoice(xml: string): ImportInvoice | null {
  const key = getInvoiceKey(xml);
  const ide = block(xml, "ide");
  if (key.length !== 44 || !ide) return null;
  const dest = block(xml, "dest");
  const lines = blocks(xml, "det").map((det) => {
    const prod = block(det, "prod");
    return {
      cProd: text(prod, "cProd"), xProd: text(prod, "xProd"), NCM: text(prod, "NCM"), CFOP: text(prod, "CFOP"),
      qCom: number(text(prod, "qCom")), vUnCom: number(text(prod, "vUnCom")), vProd: number(text(prod, "vProd")),
    };
  });

  return {
    ref: `nfe:${key}`,
    key,
    model: text(ide, "mod") === "65" ? "nfce" : "nfe",
    series: number(text(ide, "serie")),
    number: number(text(ide, "nNF")),
    issuedAt: text(ide, "dhEmi") || `${text(ide, "dEmi")}T12:00:00-03:00`,
    total: number(text(block(xml, "ICMSTot"), "vNF")),
    recipientName: text(dest, "xNome"),
    recipientDocument: text(dest, "CNPJ") || text(dest, "CPF"),
    protocol: text(block(xml, "infProt"), "nProt"),
    cancelled: false,
    lines,
    xml,
  };
}

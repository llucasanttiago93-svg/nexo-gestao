/**
 * Leitura do XML da NF-e do fornecedor (o arquivo que vem junto com a nota).
 * Só o que a entrada de mercadoria precisa: fornecedor, itens com custo real e parcelas.
 */

export interface XmlSupplier {
  document: string;
  name: string;
  tradeName: string;
  phone: string;
  address: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface XmlItem {
  code: string;
  name: string;
  barcode: string | null;
  ncm: string | null;
  cest: string | null;
  unit: string;
  quantity: number;
  /** Custo por unidade com frete, seguro, outras despesas, IPI e ICMS-ST, menos desconto. */
  unitCost: number;
}

export interface XmlInvoice {
  number: string;
  issueDate: string;
  total: number;
  supplier: XmlSupplier;
  items: XmlItem[];
  /** Parcelas (duplicatas) da nota, se houver. */
  dueDates: string[];
}

function block(xml: string, tag: string): string {
  const match = new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`).exec(xml);
  return match ? match[0] : "";
}

function blocks(xml: string, tag: string): string[] {
  return xml.match(new RegExp(`<${tag}[\\s>][\\s\\S]*?</${tag}>`, "g")) ?? [];
}

function text(xml: string, tag: string): string {
  const match = new RegExp(`<${tag}>([^<]*)</${tag}>`).exec(xml);
  return match ? decodeEntities(match[1].trim()) : "";
}

const decodeEntities = (value: string) =>
  value.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

const num = (value: string) => (value ? Number(value) : 0);
const round = (value: number, places = 4) => Math.round(value * 10 ** places) / 10 ** places;

function parseItem(det: string): XmlItem {
  const prod = block(det, "prod");
  const tax = block(det, "imposto");
  const quantity = num(text(prod, "qCom"));
  const extras = num(text(prod, "vFrete")) + num(text(prod, "vSeg")) + num(text(prod, "vOutro")) - num(text(prod, "vDesc"));
  const taxes = num(text(block(tax, "IPI"), "vIPI")) + num(text(block(tax, "ICMS"), "vICMSST"));
  const total = num(text(prod, "vProd")) + extras + taxes;
  const ean = text(prod, "cEAN");

  return {
    code: text(prod, "cProd"),
    name: text(prod, "xProd"),
    barcode: /^\d{8,14}$/.test(ean) ? ean : null,
    ncm: text(prod, "NCM") || null,
    cest: text(prod, "CEST") || null,
    unit: text(prod, "uCom").toUpperCase() || "UN",
    quantity,
    unitCost: quantity > 0 ? round(total / quantity) : 0,
  };
}

function parseSupplier(emit: string): XmlSupplier {
  const address = block(emit, "enderEmit");
  return {
    document: text(emit, "CNPJ") || text(emit, "CPF"),
    name: text(emit, "xNome"),
    tradeName: text(emit, "xFant"),
    phone: text(address, "fone"),
    address: text(address, "xLgr"),
    number: text(address, "nro"),
    neighborhood: text(address, "xBairro"),
    city: text(address, "xMun"),
    state: text(address, "UF"),
    zipCode: text(address, "CEP"),
  };
}

/** Lê o XML. Lança erro em palavras simples se não for uma NF-e. */
export function parseNfeXml(xml: string): XmlInvoice {
  const infNFe = block(xml, "infNFe");
  if (!infNFe) throw new Error("Este arquivo não parece ser o XML de uma nota fiscal (NF-e). Confira o arquivo que o fornecedor mandou.");
  const ide = block(infNFe, "ide");
  const items = blocks(infNFe, "det").map(parseItem);
  if (items.length === 0) throw new Error("A nota não tem itens.");

  return {
    number: text(ide, "nNF"),
    issueDate: (text(ide, "dhEmi") || text(ide, "dEmi")).slice(0, 10),
    total: num(text(block(infNFe, "ICMSTot"), "vNF")),
    supplier: parseSupplier(block(infNFe, "emit")),
    items,
    dueDates: blocks(block(infNFe, "cobr"), "dup").map((dup) => text(dup, "dVenc")).filter(Boolean),
  };
}

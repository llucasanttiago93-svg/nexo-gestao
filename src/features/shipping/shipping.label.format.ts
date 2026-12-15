import { barcode128Svg, canEncode128 } from "@/utils/barcode128";
import { escapeHtml } from "@/utils/print";

/** Endereço como vai impresso na etiqueta. */
export interface LabelParty {
  name: string;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
  phone: string | null;
}

export interface AddressLabelData {
  orderNumber: number;
  sender: LabelParty;
  recipient: LabelParty;
  /** Ex.: "Jadlog · .Package". */
  carrierText: string | null;
  trackingCode: string | null;
  weightKg: number | null;
}

/** CEP no formato 00000-000 (como veio, se não tiver 8 números). */
export function formatZipCode(zip: string | null): string {
  const digits = (zip ?? "").replace(/\D/g, "");
  return digits.length === 8 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : (zip ?? "");
}

function addressLines(party: LabelParty): string[] {
  const street = [party.street, party.number || (party.street ? "S/N" : null)].filter(Boolean).join(", ");
  const city = [party.city, party.state?.toUpperCase()].filter(Boolean).join("/");
  return [street, party.complement, party.district, city].filter((line): line is string => Boolean(line?.trim()));
}

function partyHtml(party: LabelParty, title: string, big: boolean): string {
  const lines = addressLines(party).map((line) => `<div>${escapeHtml(line)}</div>`).join("");
  const zip = formatZipCode(party.zipCode);
  return `<section class="${big ? "to" : "from"}">
<div class="title">${title}</div>
<div class="name">${escapeHtml(party.name)}</div>${lines}
${zip ? `<div class="zip">CEP ${escapeHtml(zip)}</div>` : ""}
${party.phone ? `<div>Tel.: ${escapeHtml(party.phone)}</div>` : ""}
</section>`;
}

function codeHtml(code: string | null, height: number): string {
  if (!code || !canEncode128(code)) return "";
  return `<div class="bars">${barcode128Svg(code, height)}</div><div class="code">${escapeHtml(code)}</div>`;
}

/** Etiqueta de endereço 10x15 cm para impressora térmica (serve para qualquer transportadora). */
export function buildAddressLabelHtml(data: AddressLabelData): string {
  const zipDigits = (data.recipient.zipCode ?? "").replace(/\D/g, "");
  const info = [`Pedido #${data.orderNumber}`, data.weightKg ? `${data.weightKg.toLocaleString("pt-BR")} kg` : null, data.carrierText]
    .filter(Boolean)
    .map((text) => escapeHtml(String(text)))
    .join(" · ");

  return `<!doctype html><html><head><meta charset="utf-8"><title>Etiqueta pedido #${data.orderNumber}</title>
<style>
  @page { size: 100mm 150mm; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; width: 100mm; height: 150mm; padding: 4mm; font-family: Arial, sans-serif; font-size: 11px; color: #000; display: flex; flex-direction: column; gap: 3mm; }
  section { border: 1px solid #000; padding: 2.5mm; }
  .title { font-size: 9px; font-weight: bold; letter-spacing: .5px; margin-bottom: 1mm; }
  .to .name { font-size: 16px; font-weight: bold; }
  .to { font-size: 13px; line-height: 1.3; flex: 1; }
  .from .name { font-weight: bold; }
  .zip { font-weight: bold; font-size: 15px; margin-top: 1mm; }
  .from .zip { font-size: 11px; }
  .bars svg { width: 100%; height: auto; display: block; }
  .code { text-align: center; font-family: monospace; font-size: 13px; font-weight: bold; letter-spacing: 1px; }
  .info { text-align: center; font-size: 11px; font-weight: bold; }
</style></head><body>
<div class="info">${info}</div>
${codeHtml(data.trackingCode, 50)}
${partyHtml(data.recipient, "DESTINATÁRIO", true)}
${zipDigits.length === 8 ? codeHtml(zipDigits, 30) : ""}
${partyHtml(data.sender, "REMETENTE", false)}
</body></html>`;
}

/** Mensagem do WhatsApp avisando o cliente que o pedido foi enviado. */
export function buildTrackingMessage(input: { orderNumber: number; companyName: string; carrier: string; trackingCode: string | null; url: string | null }): string {
  const lines = [
    input.companyName ? `Olá! Aqui é da ${input.companyName}.` : "Olá!",
    `Seu pedido #${input.orderNumber} já foi enviado.`,
    `Transportadora: ${input.carrier}`,
    input.trackingCode ? `Código de rastreio: ${input.trackingCode}` : null,
    input.url ? `Acompanhe aqui: ${input.url}` : null,
  ];
  return lines.filter(Boolean).join("\n");
}

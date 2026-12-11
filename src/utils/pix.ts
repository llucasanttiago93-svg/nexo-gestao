/**
 * PIX "copia e cola" (BR Code estático do Banco Central).
 * Gera o texto que a pessoa cola no app do banco para pagar, já com o valor.
 */

export type PixKeyKind = "cpf" | "cnpj" | "phone" | "email" | "random";

const RANDOM_KEY = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Descobre o tipo da chave e deixa no formato que o banco espera.
 * Celular precisa começar com +55 (11 números sem "+" são lidos como CPF).
 */
export function normalizePixKey(value: string): { kind: PixKeyKind; key: string } | null {
  const text = value.trim();
  if (!text) return null;

  if (RANDOM_KEY.test(text)) return { kind: "random", key: text.toLowerCase() };
  if (text.includes("@")) return EMAIL.test(text) ? { kind: "email", key: text.toLowerCase() } : null;

  const digits = text.replace(/\D/g, "");
  if (text.startsWith("+")) {
    return digits.length >= 12 && digits.length <= 13 ? { kind: "phone", key: `+${digits}` } : null;
  }
  if (digits.length === 11) return { kind: "cpf", key: digits };
  if (digits.length === 14) return { kind: "cnpj", key: digits };
  return null;
}

/** Tira acentos e símbolos: o código PIX só aceita letras simples. */
function plainText(value: string, maxLength: number): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength)
    .toUpperCase();
}

function field(id: string, value: string): string {
  return `${id}${String(value.length).padStart(2, "0")}${value}`;
}

/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF), exigido no fim do código. */
export function crc16(text: string): string {
  let crc = 0xffff;

  for (const char of text) {
    crc ^= char.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export interface PixChargeInput {
  key: string;
  receiverName: string;
  receiverCity: string;
  /** Valor em reais; sem valor, quem paga digita. */
  amount?: number;
  /** Identificação que aparece no extrato (ex.: "PEDIDO123"). */
  reference?: string;
}

/** Monta o PIX copia e cola. A chave já deve estar no formato de normalizePixKey. */
export function buildPixPayload(input: PixChargeInput): string {
  const account = field("00", "br.gov.bcb.pix") + field("01", input.key);
  const reference = input.reference?.replace(/[^A-Za-z0-9]/g, "").slice(0, 25) || "***";
  const amount = input.amount && input.amount > 0 ? field("54", input.amount.toFixed(2)) : "";

  const body = [
    field("00", "01"),
    field("26", account),
    field("52", "0000"),
    field("53", "986"),
    amount,
    field("58", "BR"),
    field("59", plainText(input.receiverName, 25) || "RECEBEDOR"),
    field("60", plainText(input.receiverCity, 15) || "BRASIL"),
    field("62", field("05", reference)),
    "6304",
  ].join("");

  return body + crc16(body);
}

/**
 * Link que abre o WhatsApp com a mensagem pronta.
 * Sem telefone, o WhatsApp pede para escolher o contato.
 */
export function buildWhatsAppUrl(phone: string | null | undefined, text: string): string {
  const digits = (phone ?? "").replace(/\D/g, "");
  const number = digits && digits.length <= 11 ? `55${digits}` : digits;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

/** Endereço numa linha: "Rua X, 10 - Centro - Cidade/UF". */
export function joinAddress(parts: { street?: string | null; number?: string | null; district?: string | null; city?: string | null; state?: string | null }): string | null {
  const street = [parts.street, parts.number].filter(Boolean).join(", ");
  const city = [parts.city, parts.state].filter(Boolean).join("/");
  const text = [street, parts.district, city].filter(Boolean).join(" - ");
  return text || null;
}

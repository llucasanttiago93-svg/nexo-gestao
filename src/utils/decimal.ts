/** Converte um valor digitado no formato brasileiro ("1.234,56") em número. */
export function parseBrazilianDecimal(value: string): number {
  return Number(value.replace(/\./g, "").replace(",", ".").trim());
}

/** Formata um número para edição no formato brasileiro, sem separador de milhar ("1234,56"). */
export function toBrazilianDecimalInput(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

/** Valor em reais para mensagens, ex.: "R$ 1.234,50". */
export function formatMoneyBRL(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

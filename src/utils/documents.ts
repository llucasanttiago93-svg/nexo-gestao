/** Mantém só os números (tira pontos, barras, traços e espaços). */
export function digitsOnly(text: string | null | undefined): string {
  return (text ?? "").replace(/\D/g, "");
}

function allSameDigit(digits: string): boolean {
  return /^(\d)\1+$/.test(digits);
}

function checkDigit(digits: string, weights: number[]): number {
  const sum = weights.reduce((total, weight, index) => total + Number(digits[index]) * weight, 0);
  const rest = sum % 11;
  return rest < 2 ? 0 : 11 - rest;
}

/** CPF válido (11 números com os dois dígitos verificadores certos). */
export function isValidCpf(value: string | null | undefined): boolean {
  const digits = digitsOnly(value);
  if (digits.length !== 11 || allSameDigit(digits)) return false;

  const first = checkDigit(digits, [10, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(digits, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);

  return first === Number(digits[9]) && second === Number(digits[10]);
}

/** CNPJ válido (14 números com os dois dígitos verificadores certos). */
export function isValidCnpj(value: string | null | undefined): boolean {
  const digits = digitsOnly(value);
  if (digits.length !== 14 || allSameDigit(digits)) return false;

  const first = checkDigit(digits, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);
  const second = checkDigit(digits, [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]);

  return first === Number(digits[12]) && second === Number(digits[13]);
}

export type DocumentKind = "cpf" | "cnpj" | null;

/** Diz se o texto é um CPF ou CNPJ válido. */
export function detectDocument(value: string | null | undefined): DocumentKind {
  if (isValidCpf(value)) return "cpf";
  if (isValidCnpj(value)) return "cnpj";
  return null;
}

/** CPF 000.000.000-00 ou CNPJ 00.000.000/0000-00; outros textos voltam como estão. */
export function formatDocument(value: string | null | undefined): string {
  const digits = digitsOnly(value);

  if (digits.length === 11) return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  if (digits.length === 14) return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");

  return value ?? "";
}

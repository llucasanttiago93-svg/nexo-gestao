/** Sem acento e minúsculo, para comparar o que a pessoa digitou. */
export function normalizeText(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR").trim();
}

/** Algum dos textos contém o termo (sem diferenciar acento e maiúscula). Termo vazio = sim. */
export function matchesText(term: string, values: (string | null | undefined)[]): boolean {
  const wanted = normalizeText(term);
  if (!wanted) return true;
  return values.some((value) => value && normalizeText(value).includes(wanted));
}

/** Dia (AAAA-MM-DD) no horário de quem usa o sistema. */
export function localDay(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  const pad = (number: number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** O caixa foi aberto num dia que já passou (ninguém fechou no fim do dia). */
export function isOpenSinceBeforeToday(openedAt: string, now: Date): boolean {
  return localDay(openedAt) < localDay(now);
}

/** "ontem" ou "14/12": para o aviso do caixa de outro dia. */
export function describeOpenedDay(openedAt: string, now: Date): string {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (localDay(openedAt) === localDay(yesterday)) return "ontem";
  return new Date(openedAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
}

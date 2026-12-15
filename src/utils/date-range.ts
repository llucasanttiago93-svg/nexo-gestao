export interface DateRange {
  /** Início em ISO (inclusivo). */
  start: string;
  /** Fim em ISO (exclusivo). */
  end: string;
}

/** Intervalo de um mês inteiro: 0 = mês atual, -1 = mês anterior. */
export function getMonthRange(offset: number, now = new Date()): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);

  return {
    start: start.toISOString(),
    end: end.toISOString(),
  };
}

/** Data de hoje no fuso do aparelho, no formato AAAA-MM-DD. */
export function getLocalToday(now = new Date()): string {
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export type PeriodKey = "all" | "today" | "7d" | "30d" | "month" | "last_month";

export const PERIOD_OPTIONS: { value: PeriodKey; label: string }[] = [
  { value: "all", label: "Qualquer data" },
  { value: "today", label: "Hoje" },
  { value: "7d", label: "Últimos 7 dias" },
  { value: "30d", label: "Últimos 30 dias" },
  { value: "month", label: "Este mês" },
  { value: "last_month", label: "Mês passado" },
];

/** Intervalo de um período rápido; "all" = sem filtro (null). Dias contam pelo fuso do aparelho. */
export function getPeriodRange(period: PeriodKey, now = new Date()): DateRange | null {
  if (period === "all") return null;
  if (period === "month") return getMonthRange(0, now);
  if (period === "last_month") return getMonthRange(-1, now);
  const days = period === "today" ? 0 : period === "7d" ? 6 : 29;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

/** Um dia inteiro: 0 = hoje, -1 = ontem (fuso do aparelho). */
export function getDayRange(offset: number, now = new Date()): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset + 1);
  return { start: start.toISOString(), end: end.toISOString() };
}

/**
 * Do dia 1 do mês passado até o mesmo dia de hoje (inclusive), para comparar
 * o mês em andamento com o mesmo pedaço do mês anterior. Em 31/03 vai até o fim de fevereiro.
 */
export function getSamePeriodLastMonth(now = new Date()): DateRange {
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth(), 1);
  const sameDay = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate() + 1);
  const end = sameDay < monthEnd ? sameDay : monthEnd;
  return { start: start.toISOString(), end: end.toISOString() };
}

/** Período escolhido na tela: qualquer data, hoje, um mês inteiro ou de uma data até outra. */
export type DatePeriod =
  | { kind: "all" }
  | { kind: "today" }
  | { kind: "month"; year: number; month: number }
  | { kind: "range"; from: string; to: string };

/** Intervalo do período (fim exclusivo); null = sem filtro. Datas AAAA-MM-DD no fuso do aparelho. */
export function getDatePeriodRange(period: DatePeriod, now = new Date()): DateRange | null {
  if (period.kind === "all") return null;
  if (period.kind === "today") return getDayRange(0, now);
  if (period.kind === "month") {
    return { start: new Date(period.year, period.month, 1).toISOString(), end: new Date(period.year, period.month + 1, 1).toISOString() };
  }
  const [from, to] = period.from <= period.to ? [period.from, period.to] : [period.to, period.from];
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  return { start: new Date(fy, fm - 1, fd).toISOString(), end: new Date(ty, tm - 1, td + 1).toISOString() };
}

/** Mês anterior (-1) ou seguinte (+1), virando o ano quando precisa. */
export function shiftMonth(year: number, month: number, step: number): { year: number; month: number } {
  const date = new Date(year, month + step, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

/** "dezembro de 2026". */
export function formatMonthYear(year: number, month: number): string {
  return new Date(year, month, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
}

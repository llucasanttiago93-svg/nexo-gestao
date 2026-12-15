// Período escolhido nas listas (como o filtro "Data do pedido" do Bling). Funções puras.
// As datas são AAAA-MM-DD no fuso do aparelho; "até" inclui o dia inteiro.

import { getLocalToday, type DateRange } from "@/utils/date-range";

export type PeriodPreset = "today" | "yesterday" | "7d" | "30d" | "this_month" | "last_month" | "this_year";

export interface PeriodSelection {
  from: string;
  to: string;
  /** Atalho escolhido; sem ele, o período foi escolhido à mão (datas ou mês). */
  preset?: PeriodPreset;
}

export const PERIOD_PRESETS: { value: PeriodPreset; label: string }[] = [
  { value: "today", label: "Hoje" },
  { value: "yesterday", label: "Ontem" },
  { value: "7d", label: "Últimos 7 dias" },
  { value: "30d", label: "Últimos 30 dias" },
  { value: "this_month", label: "Este mês" },
  { value: "last_month", label: "Mês passado" },
  { value: "this_year", label: "Este ano" },
];

const toIso = (date: Date) => getLocalToday(date);
const day = (now: Date, offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);

/** Um mês inteiro (mês de 0 a 11). */
export function monthSelection(year: number, month: number): PeriodSelection {
  return { from: toIso(new Date(year, month, 1)), to: toIso(new Date(year, month + 1, 0)) };
}

export function presetSelection(preset: PeriodPreset, now = new Date()): PeriodSelection {
  const today = toIso(now);
  const ranges: Record<PeriodPreset, () => Omit<PeriodSelection, "preset">> = {
    today: () => ({ from: today, to: today }),
    yesterday: () => ({ from: toIso(day(now, -1)), to: toIso(day(now, -1)) }),
    "7d": () => ({ from: toIso(day(now, -6)), to: today }),
    "30d": () => ({ from: toIso(day(now, -29)), to: today }),
    this_month: () => ({ from: toIso(new Date(now.getFullYear(), now.getMonth(), 1)), to: today }),
    last_month: () => monthSelection(now.getFullYear(), now.getMonth() - 1),
    this_year: () => ({ from: `${now.getFullYear()}-01-01`, to: today }),
  };
  return { ...ranges[preset](), preset };
}

/** Intervalo para a consulta (início inclusivo, fim exclusivo: o dia seguinte ao "até"). Datas trocadas são acertadas. */
export function toDateRange(selection: PeriodSelection): DateRange {
  const [from, to] = selection.from <= selection.to ? [selection.from, selection.to] : [selection.to, selection.from];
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

const br = (iso: string) => iso.split("-").reverse().join("/");

/** "14/12/2026" (um dia só) ou "01/12/2026 até 14/12/2026". */
export function formatSelection(selection: PeriodSelection): string {
  return selection.from === selection.to ? br(selection.from) : `${br(selection.from)} até ${br(selection.to)}`;
}

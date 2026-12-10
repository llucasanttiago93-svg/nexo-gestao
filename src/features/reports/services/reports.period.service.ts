import type { ReportPeriod } from "@/features/reports/reports.types";

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Primeiro e último dia do mês atual. */
export function getCurrentMonthPeriod(): ReportPeriod {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);

  return { startDate: toIsoDate(start), endDate: toIsoDate(end) };
}

export async function getDefaultReportPeriod(): Promise<ReportPeriod> {
  return getCurrentMonthPeriod();
}

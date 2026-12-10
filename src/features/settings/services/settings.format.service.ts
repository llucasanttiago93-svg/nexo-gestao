import type { CompanyPreferences } from "@/features/settings/settings.types";

type Currency = CompanyPreferences["currency"];
type DateFormat = CompanyPreferences["date_format"];

const CURRENCY_LOCALES: Record<Currency, string> = {
  BRL: "pt-BR",
  USD: "en-US",
  EUR: "de-DE",
};

interface DateParts {
  year: string;
  month: string;
  day: string;
}

function getDateParts(
  value: string | Date,
  timezone: string,
): DateParts | null {
  // Data sem hora ("2026-12-10"): é o dia do calendário, sem fuso.
  // Converter para Date a trataria como meia-noite UTC e mostraria o dia anterior no Brasil.
  const plainDate = typeof value === "string" ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(value) : null;

  if (plainDate) {
    return { year: plainDate[1], month: plainDate[2], day: plainDate[3] };
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const find = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value;

  const year = find("year");
  const month = find("month");
  const day = find("day");

  if (!year || !month || !day) {
    return null;
  }

  return { year, month, day };
}

export function formatCurrencyValue(
  value: number,
  currency: Currency,
): string {
  return new Intl.NumberFormat(
    CURRENCY_LOCALES[currency] ?? "pt-BR",
    {
      style: "currency",
      currency: CURRENCY_LOCALES[currency] ? currency : "BRL",
    },
  ).format(value);
}

export function formatDateValue(
  value: string | Date,
  dateFormat: DateFormat,
  timezone: string,
): string {
  const parts = getDateParts(value, timezone);

  if (!parts) {
    return "-";
  }

  switch (dateFormat) {
    case "MM/DD/YYYY":
      return `${parts.month}/${parts.day}/${parts.year}`;

    case "YYYY-MM-DD":
      return `${parts.year}-${parts.month}-${parts.day}`;

    case "DD/MM/YYYY":
    default:
      return `${parts.day}/${parts.month}/${parts.year}`;
  }
}

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  BRL: "R$",
  USD: "$",
  EUR: "€",
};

export function getCurrencySymbol(currency: Currency): string {
  return CURRENCY_SYMBOLS[currency] ?? "R$";
}

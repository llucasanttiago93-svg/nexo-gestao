import { FISCAL_STATUS_LABELS } from "@/features/fiscal/fiscal.constants";

import type { FiscalDocumentStatus } from "@/features/fiscal/fiscal.types";

interface InvoiceStatusFilterProps {
  value: FiscalDocumentStatus | "all";
  onChange: (value: FiscalDocumentStatus | "all") => void;
}

const OPTIONS = Object.entries(FISCAL_STATUS_LABELS) as [FiscalDocumentStatus, string][];

export function InvoiceStatusFilter({ value, onChange }: InvoiceStatusFilterProps) {
  return (
    <label className="flex w-full items-center gap-2 text-sm text-[var(--color-text-secondary)] sm:w-auto">
      <span className="sr-only">Situação</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as FiscalDocumentStatus | "all")}
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] sm:w-auto"
      >
        <option value="all">Todas as situações</option>
        {OPTIONS.map(([status, label]) => (
          <option key={status} value={status}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}

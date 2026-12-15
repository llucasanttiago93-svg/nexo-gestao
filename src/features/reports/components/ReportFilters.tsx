import { PeriodPicker } from "@/components/ui/PeriodPicker";
import { useCustomersQuery } from "@/features/customers/hooks/customers.queries";
import {
  REPORT_CUSTOMER_OPTIONS_LIMIT,
  REPORT_PAYMENT_METHOD_OPTIONS,
} from "@/features/reports/reports.constants";

import type { ReactNode } from "react";
import type { ReportFilters as ReportFiltersType } from "@/features/reports/reports.types";

interface ReportFiltersProps {
  filters: ReportFiltersType;
  onChange: (filters: ReportFiltersType) => void;
}

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

export function ReportFilters({ filters, onChange }: ReportFiltersProps) {
  const customersQuery = useCustomersQuery({ pageSize: REPORT_CUSTOMER_OPTIONS_LIMIT });
  const customers = customersQuery.data?.customers ?? [];
  const update = (field: keyof ReportFiltersType, value: string) => onChange({ ...filters, [field]: value });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      {/* minmax(0,1fr) e min-w-0: nomes longos de cliente não empurram os campos para fora do quadro no celular. */}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 xl:grid-cols-4 [&>*]:min-w-0">
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Período</span>
          <PeriodPicker
            label="Vendas de"
            value={filters.startDate && filters.endDate ? { from: filters.startDate, to: filters.endDate } : null}
            onChange={(period) => onChange({ ...filters, startDate: period?.from ?? "", endDate: period?.to ?? "" })}
          />
        </div>

        <Field label="Cliente">
          <select value={filters.customerId ?? ""} onChange={(e) => update("customerId", e.target.value)} className={FIELD_CLASS}>
            <option value="">Todos os clientes</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>{customer.name}</option>
            ))}
          </select>
        </Field>

        <Field label="Forma de pagamento">
          <select value={filters.paymentMethod ?? ""} onChange={(e) => update("paymentMethod", e.target.value)} className={FIELD_CLASS}>
            <option value="">Todas</option>
            {REPORT_PAYMENT_METHOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </Field>
      </div>
    </div>
  );
}

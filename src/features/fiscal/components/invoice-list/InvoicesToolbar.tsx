import { Search } from "lucide-react";

import { PeriodPicker } from "@/components/ui/PeriodPicker";
import { InvoiceStatusFilter } from "@/features/fiscal/components/invoice-list/InvoiceStatusFilter";

import type { useInvoicesList } from "@/features/fiscal/hooks/useInvoicesList";

/** Busca (número ou cliente) numa linha; data da nota e situação na linha de baixo. */
export function InvoicesToolbar({ list }: { list: ReturnType<typeof useInvoicesList> }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-sm)]">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
        <input
          type="search"
          value={list.search}
          onChange={(event) => list.setSearch(event.target.value)}
          placeholder="Buscar pelo número da nota ou nome do cliente..."
          className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white pl-10 pr-3 text-sm outline-none placeholder:text-[var(--color-text-muted)] focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <PeriodPicker label="Data da nota" value={list.period} onChange={list.setPeriod} />
        <InvoiceStatusFilter value={list.status} onChange={list.setStatus} />
      </div>
      {list.query.isFetching && <p className="text-xs text-[var(--color-text-muted)]">Atualizando...</p>}
    </section>
  );
}

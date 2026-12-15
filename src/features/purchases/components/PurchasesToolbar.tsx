import { Search } from "lucide-react";

import { PeriodPicker } from "@/components/ui/PeriodPicker";

import type { usePurchasesList } from "@/features/purchases/hooks/usePurchasesList";

/** Busca numa linha; data da compra na linha de baixo. */
export function PurchasesToolbar({ list }: { list: ReturnType<typeof usePurchasesList> }) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-[var(--shadow-sm)]">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
        <input
          type="search"
          value={list.search}
          onChange={(event) => list.setSearch(event.target.value)}
          placeholder="Buscar pelo número da compra ou nome do fornecedor..."
          className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white pl-10 pr-3 text-sm outline-none placeholder:text-[var(--color-text-muted)] focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <PeriodPicker label="Data da compra" value={list.period} onChange={list.setPeriod} />
      </div>
    </section>
  );
}

import { POS_TABS } from "@/features/pos/pos.constants";

import type { PosTab } from "@/features/pos/pos.types";

interface PosStepTabsProps {
  value: PosTab;
  onChange: (tab: PosTab) => void;
}

/** Abas da venda na ordem do atendimento: produto, cliente e pagamento. */
export function PosStepTabs({ value, onChange }: PosStepTabsProps) {
  return (
    <div role="tablist" aria-label="Etapas da venda" className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1">
      {POS_TABS.map((tab, index) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            title={`${tab.label} (${tab.key})`}
            onClick={() => onChange(tab.value)}
            className={`flex h-11 items-center justify-center xl:h-9 gap-1.5 rounded-lg px-2 text-sm font-semibold transition ${active ? "bg-green-600 text-white shadow-sm" : "text-slate-600 hover:bg-white"}`}
          >
            <span className={`hidden h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs sm:inline-flex ${active ? "bg-white/25" : "bg-slate-200"}`}>{index + 1}</span>
            <span className="truncate">{tab.label}</span>
            <span className={`hidden text-xs font-normal 2xl:inline ${active ? "text-green-100" : "text-slate-400"}`}>({tab.key})</span>
          </button>
        );
      })}
    </div>
  );
}

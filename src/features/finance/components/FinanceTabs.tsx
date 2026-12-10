import { FINANCE_TABS, type FinanceTab } from "@/features/finance/finance.constants";

interface FinanceTabsProps {
  active: FinanceTab;
  onChange: (tab: FinanceTab) => void;
}

export function FinanceTabs({ active, onChange }: FinanceTabsProps) {
  return (
    <div className="overflow-x-auto border-b border-gray-200">
      <nav className="flex min-w-max gap-6">
        {FINANCE_TABS.map((tab) => {
          const isActive = active === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative pb-3 text-sm font-medium transition ${
                isActive ? "text-gray-900" : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {tab.label}

              {isActive && (
                <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-gray-900" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

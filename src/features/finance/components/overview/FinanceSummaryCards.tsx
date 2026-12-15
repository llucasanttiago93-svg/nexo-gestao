import type { ReactNode } from "react";
import { ArrowDownCircle, ArrowUpCircle, RefreshCw, Wallet } from "lucide-react";

import { useSettings } from "@/features/settings/hooks/useSettings";

import type { FinanceSummary } from "@/features/finance/finance.types";

interface SummaryCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  iconBackground: string;
  valueClassName?: string;
}

function SummaryCard({ label, value, hint, icon, iconBackground, valueClassName = "text-gray-900" }: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">{label}</p>
          <p className={`mt-2 text-2xl font-bold ${valueClassName}`}>{value}</p>
          {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
        </div>

        <div className={`rounded-lg p-2.5 ${iconBackground}`}>{icon}</div>
      </div>
    </div>
  );
}

interface FinanceSummaryCardsProps {
  summary: FinanceSummary | undefined;
  isLoading: boolean;
}

export function FinanceSummaryCards({ summary, isLoading }: FinanceSummaryCardsProps) {
  const { formatCurrency } = useSettings();
  const show = (value: number | undefined) => (isLoading ? "..." : formatCurrency(value ?? 0));
  const balance = summary?.balance ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SummaryCard
        label="Saldo em contas"
        value={show(summary?.accountBalance)}
        icon={<Wallet className="h-5 w-5 text-gray-700" />}
        iconBackground="bg-gray-100"
      />
      <SummaryCard
        label="A receber"
        value={show(summary?.totalReceivable)}
        hint="Tudo em aberto, somando os meses futuros"
        icon={<ArrowUpCircle className="h-5 w-5 text-green-600" />}
        iconBackground="bg-green-50"
      />
      <SummaryCard
        label="A pagar"
        value={show(summary?.totalPayable)}
        hint="Tudo em aberto, somando os meses futuros"
        icon={<ArrowDownCircle className="h-5 w-5 text-red-600" />}
        iconBackground="bg-red-50"
      />
      <SummaryCard
        label="Resultado realizado"
        value={show(summary?.balance)}
        hint="Entradas − saídas"
        icon={<RefreshCw className="h-5 w-5 text-blue-600" />}
        iconBackground="bg-blue-50"
        valueClassName={balance >= 0 ? "text-gray-900" : "text-red-600"}
      />
    </div>
  );
}

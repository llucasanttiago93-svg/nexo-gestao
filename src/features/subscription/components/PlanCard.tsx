import { Check } from "lucide-react";

import { formatPlanPrice } from "@/features/subscription/subscription.rules";

import type { Plan } from "@/features/subscription/subscription.types";

function limitLabel(value: number | null, singular: string, plural: string): string {
  if (value === null) return `${plural} ilimitados`;
  return `Até ${value} ${value === 1 ? singular : plural}`;
}

interface PlanCardProps {
  plan: Plan;
  isCurrent: boolean;
}

export function PlanCard({ plan, isCurrent }: PlanCardProps) {
  return (
    <div
      className={`flex flex-col rounded-xl border bg-white p-5 shadow-sm ${
        isCurrent ? "border-blue-500 ring-2 ring-blue-100" : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
        {isCurrent && (
          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">Plano atual</span>
        )}
      </div>
      {plan.description && <p className="mt-1 text-sm text-slate-500">{plan.description}</p>}
      <p className="mt-4 text-2xl font-bold text-slate-900">{formatPlanPrice(plan.priceCents)}</p>

      <ul className="mt-4 space-y-2 text-sm text-slate-600">
        <li>{limitLabel(plan.maxUsers, "usuário", "usuários")}</li>
        <li>{limitLabel(plan.maxProducts, "produto", "produtos")}</li>
        <li>{limitLabel(plan.maxOrdersPerMonth, "pedido por mês", "pedidos por mês")}</li>
      </ul>

      <ul className="mt-4 flex-1 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-700">
        {plan.modules.map((module) => (
          <li key={module.slug} className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-emerald-600" />
            {module.name}
          </li>
        ))}
      </ul>

      <button
        type="button"
        disabled
        title="A contratação online chega em breve"
        className="mt-5 h-10 rounded-lg border border-slate-200 text-sm font-medium text-slate-500 disabled:cursor-not-allowed"
      >
        {isCurrent ? "Seu plano" : "Contratação em breve"}
      </button>
    </div>
  );
}

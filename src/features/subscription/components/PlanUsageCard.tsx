import {
  formatUsage,
  getUsageLevel,
  getUsagePercent,
  RESOURCE_LABELS,
} from "@/features/subscription/subscription.usage";

import type { ResourceUsage } from "@/features/subscription/subscription.types";

const BAR_COLORS = {
  ok: "bg-blue-600",
  warning: "bg-amber-500",
  full: "bg-red-600",
};

function UsageRow({ usage }: { usage: ResourceUsage }) {
  const level = getUsageLevel(usage);

  return (
    <li>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-slate-600">{RESOURCE_LABELS[usage.resource]}</span>
        <span className="font-medium text-slate-900">{formatUsage(usage)}</span>
      </div>
      {usage.limit !== null && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full ${BAR_COLORS[level]}`}
            style={{ width: `${getUsagePercent(usage)}%` }}
          />
        </div>
      )}
      {level === "full" && (
        <p className="mt-1 text-xs text-red-700">Limite atingido. Mude de plano para cadastrar mais.</p>
      )}
    </li>
  );
}

/** Quanto a empresa usa de cada limite do plano. */
export function PlanUsageCard({ usage }: { usage: ResourceUsage[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Uso do plano</p>
      <ul className="mt-4 space-y-4">
        {usage.map((item) => (
          <UsageRow key={item.resource} usage={item} />
        ))}
      </ul>
    </div>
  );
}

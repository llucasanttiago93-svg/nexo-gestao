import { FilePen, FilePlus2, Trash2 } from "lucide-react";

import { describeActivity, describeChangedFields, getAreaLabel } from "@/features/activity/activity.format";

import type { ActivityAction, ActivityEntry } from "@/features/activity/activity.types";

const ACTION_STYLES: Record<ActivityAction, { icon: typeof FilePen; className: string }> = {
  insert: { icon: FilePlus2, className: "bg-green-50 text-green-700" },
  update: { icon: FilePen, className: "bg-blue-50 text-blue-700" },
  delete: { icon: Trash2, className: "bg-red-50 text-red-700" },
};

function formatWhen(value: string): string {
  return new Date(value).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ActivityItem({ entry }: { entry: ActivityEntry }) {
  const style = ACTION_STYLES[entry.action];
  const Icon = style.icon;
  const fields = describeChangedFields(entry);

  return (
    <li className="flex gap-3 px-4 py-4 sm:px-5">
      <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${style.className}`}>
        <Icon size={16} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm text-slate-900">{describeActivity(entry)}</p>
        {fields && <p className="mt-0.5 text-xs text-slate-500">Mudou: {fields}</p>}
        <p className="mt-1 text-xs text-slate-400">
          {getAreaLabel(entry.tableName)} · {formatWhen(entry.createdAt)}
        </p>
      </div>
    </li>
  );
}

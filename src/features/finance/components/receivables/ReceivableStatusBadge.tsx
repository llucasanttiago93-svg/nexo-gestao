import { getReceivableListStatus } from "@/features/finance/components/receivables/receivable-status";

import { getEffectiveStatus } from "@/features/finance/finance.rules";
import { getLocalToday } from "@/utils/date-range";

import type { AccountReceivable } from "@/features/finance/finance.types";

export function ReceivableStatusBadge({ receivable }: { receivable: Pick<AccountReceivable, "status" | "nextDueDate"> }) {
  const config = getReceivableListStatus(getEffectiveStatus(receivable.status, receivable.nextDueDate, getLocalToday()) as AccountReceivable["status"]);
  const StatusIcon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
    >
      <StatusIcon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}

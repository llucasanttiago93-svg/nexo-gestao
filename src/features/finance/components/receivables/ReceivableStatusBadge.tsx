import { getReceivableListStatus } from "@/features/finance/components/receivables/receivable-status";

import type { AccountReceivable } from "@/features/finance/finance.types";

export function ReceivableStatusBadge({ status }: { status: AccountReceivable["status"] }) {
  const config = getReceivableListStatus(status);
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

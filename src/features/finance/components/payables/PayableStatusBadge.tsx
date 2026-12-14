import { getPayableStatus } from "@/features/finance/components/payables/payable-status";

import { getEffectiveStatus } from "@/features/finance/finance.rules";
import { getLocalToday } from "@/utils/date-range";

import type { AccountPayable } from "@/features/finance/finance.types";

interface PayableStatusBadgeProps {
  status: AccountPayable["status"];
  /** Próximo vencimento: em aberto com data passada aparece como vencida. */
  dueDate?: string | null;
  className?: string;
}

export function PayableStatusBadge({ status, dueDate, className = "" }: PayableStatusBadgeProps) {
  const config = getPayableStatus(getEffectiveStatus(status, dueDate, getLocalToday()) as AccountPayable["status"]);

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${config.className} ${className}`}>
      {config.label}
    </span>
  );
}

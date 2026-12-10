import { getPayableStatus } from "@/features/finance/components/payables/payable-status";

import type { AccountPayable } from "@/features/finance/finance.types";

interface PayableStatusBadgeProps {
  status: AccountPayable["status"];
  className?: string;
}

export function PayableStatusBadge({ status, className = "" }: PayableStatusBadgeProps) {
  const config = getPayableStatus(status);

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${config.className} ${className}`}>
      {config.label}
    </span>
  );
}

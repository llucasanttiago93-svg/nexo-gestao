import { formatOrderStatus, getOrderStatusClass } from "@/features/dashboard/dashboard.format";

export function OrderStatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getOrderStatusClass(status)}`}>
      {formatOrderStatus(status)}
    </span>
  );
}

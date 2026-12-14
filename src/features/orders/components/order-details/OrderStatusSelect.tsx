import { ORDER_STATUS_OPTIONS } from "@/features/orders/components/order-details/order-status.config";
import { useUpdateOrderStatusMutation } from "@/features/orders/hooks/orders.mutations";
import { getStatusChangeWarning } from "@/features/orders/orders.rules";
import { getErrorMessage } from "@/utils/errors";

import type { OrderStatus, PaymentStatus } from "@/features/orders/orders.types";

interface OrderStatusSelectProps {
  orderId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
}

export function OrderStatusSelect({ orderId, status, paymentStatus }: OrderStatusSelectProps) {
  const mutation = useUpdateOrderStatusMutation();

  function change(next: OrderStatus) {
    const warning = getStatusChangeWarning({ status, paymentStatus }, next);
    if (warning && !window.confirm(warning)) return;
    mutation.mutate({ orderId, status: next });
  }

  return (
    <div className="w-full sm:w-auto sm:min-w-[220px]">
      <label
        htmlFor="order-status"
        className="mb-1.5 block text-xs font-medium text-[var(--color-text-muted)]"
      >
        Status do pedido
      </label>

      <select
        id="order-status"
        value={status}
        onChange={(event) => change(event.target.value as OrderStatus)}
        disabled={mutation.isPending}
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm font-medium text-[var(--color-text-primary)] outline-none transition focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10 disabled:cursor-not-allowed disabled:opacity-60 sm:w-[220px]"
      >
        {ORDER_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {mutation.isPending && (
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">Atualizando status...</p>
      )}

      {mutation.isError && (
        <p className="mt-1.5 text-xs text-red-600">
          {getErrorMessage(mutation.error, "Não foi possível atualizar o status.")}
        </p>
      )}
    </div>
  );
}

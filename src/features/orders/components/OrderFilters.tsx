import { PeriodPicker } from "@/components/ui/PeriodPicker";
import { ORDER_STATUS_LABELS } from "@/features/orders/orders.constants";
import type { PeriodSelection } from "@/utils/period";

import type { OrderStatus, PaymentStatus } from "@/features/orders/orders.types";

interface OrderFiltersProps {
  /** null = todas as datas (só pelo link do painel). */
  period: PeriodSelection | null;
  status: OrderStatus | "all";
  paymentStatus: PaymentStatus | "all";
  onPeriodChange: (value: PeriodSelection) => void;
  onStatusChange: (value: OrderStatus | "all") => void;
  onPaymentStatusChange: (value: PaymentStatus | "all") => void;
}

const SELECT =
  "h-10 w-full rounded-lg sm:w-auto border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const STATUS_OPTIONS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "Todas as situações" },
  ...(Object.entries(ORDER_STATUS_LABELS) as [OrderStatus, string][]).map(([value, label]) => ({ value, label })),
];

const PAYMENT_OPTIONS: { value: PaymentStatus | "all"; label: string }[] = [
  { value: "all", label: "Pago ou não" },
  { value: "pending", label: "Não pago" },
  { value: "partially_paid", label: "Pago em parte" },
  { value: "paid", label: "Pago" },
  { value: "refunded", label: "Devolvido ao cliente" },
];

/** Filtros da lista de pedidos: período, situação e pagamento. */
export function OrderFilters(props: OrderFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <PeriodPicker label="Data do pedido" value={props.period} onChange={props.onPeriodChange} />
      <select aria-label="Situação do pedido" value={props.status} className={SELECT}
        onChange={(event) => props.onStatusChange(event.target.value as OrderStatus | "all")}>
        {STATUS_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      <select aria-label="Pagamento" value={props.paymentStatus} className={SELECT}
        onChange={(event) => props.onPaymentStatusChange(event.target.value as PaymentStatus | "all")}>
        {PAYMENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}

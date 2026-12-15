import { PeriodPicker } from "@/components/ui/PeriodPicker";
import type { PeriodSelection } from "@/utils/period";

import type { PaymentStatus } from "@/features/orders/orders.types";

interface OrderFiltersProps {
  /** null = todas as datas. */
  period: PeriodSelection | null;
  paymentStatus: PaymentStatus | "all";
  onPeriodChange: (value: PeriodSelection) => void;
  onPaymentStatusChange: (value: PaymentStatus | "all") => void;
}

const SELECT =
  "h-10 w-full rounded-lg sm:w-auto border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const PAYMENT_OPTIONS: { value: PaymentStatus | "all"; label: string }[] = [
  { value: "all", label: "Pago ou não" },
  { value: "pending", label: "Não pago" },
  { value: "partially_paid", label: "Pago em parte" },
  { value: "paid", label: "Pago" },
  { value: "refunded", label: "Devolvido ao cliente" },
];

/** Filtros da lista de pedidos: período e pagamento (a situação fica nas abas). */
export function OrderFilters(props: OrderFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <PeriodPicker label="Data do pedido" value={props.period} onChange={props.onPeriodChange} />
      <select aria-label="Pagamento" value={props.paymentStatus} className={SELECT}
        onChange={(event) => props.onPaymentStatusChange(event.target.value as PaymentStatus | "all")}>
        {PAYMENT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}

import {
  ORDER_LABEL_CLASS,
  ORDER_SELECT_CLASS,
} from "@/features/orders/components/order-create/order-create.styles";
import { PAYMENT_METHOD_OPTIONS } from "@/features/orders/orders.constants";

interface OrderInfoSectionProps {
  paymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  title?: string;
}

export function OrderInfoSection({
  paymentMethod,
  onPaymentMethodChange,
  notes,
  onNotesChange,
  title = "Informações do pedido",
}: OrderInfoSectionProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
        {title}
      </h2>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="paymentMethod" className={ORDER_LABEL_CLASS}>
            Forma de pagamento
          </label>

          <select
            id="paymentMethod"
            value={paymentMethod}
            onChange={(event) => onPaymentMethodChange(event.target.value)}
            className={ORDER_SELECT_CLASS}
          >
            <option value="">Selecione</option>
            {PAYMENT_METHOD_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="notes" className={ORDER_LABEL_CLASS}>Observações</label>

          <textarea
            id="notes"
            value={notes}
            onChange={(event) => onNotesChange(event.target.value)}
            rows={3}
            placeholder="Adicione alguma observação..."
            className="w-full resize-none rounded-lg border border-[var(--color-border)] bg-white px-3 py-2.5 text-sm text-[var(--color-text-primary)] outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>
    </section>
  );
}

import { useState } from "react";

import { Check } from "lucide-react";

import { ORDER_LABEL_CLASS } from "@/features/orders/components/order-create/order-create.styles";
import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_OPTIONS, SALES_CHANNEL_OPTIONS } from "@/features/orders/orders.constants";

interface OrderInfoSectionProps {
  paymentMethod: string;
  onPaymentMethodChange: (value: string) => void;
  notes: string;
  onNotesChange: (value: string) => void;
  /** Sem estes dois, o campo "Onde foi a venda" não aparece (ex.: orçamento). */
  salesChannel?: string;
  onSalesChannelChange?: (value: string) => void;
  title?: string;
}

/** Pix já vem escolhido; as outras formas só aparecem ao clicar em "Outras formas de pagamento". */
function PaymentMethodPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [showAll, setShowAll] = useState(false);
  const label = PAYMENT_METHOD_LABELS[value] ?? "Não informada";

  return (
    <div>
      <p className={ORDER_LABEL_CLASS}>Forma de pagamento</p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-10 items-center gap-2 rounded-lg border border-blue-500 bg-blue-50 px-4 text-sm font-semibold text-blue-700">
          <Check className="h-4 w-4" aria-hidden="true" />
          {label}
        </span>
        <button type="button" onClick={() => setShowAll((open) => !open)} aria-expanded={showAll} className="h-10 px-2 text-sm font-medium text-blue-600 hover:underline">
          {showAll ? "Esconder as outras formas" : "Outras formas de pagamento"}
        </button>
      </div>

      {showAll && (
        <div className="mt-3 flex flex-wrap gap-2">
          {PAYMENT_METHOD_OPTIONS.filter((option) => option.value !== value).map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => { onChange(option.value); setShowAll(false); }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-slate-50"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SalesChannelSelect({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label htmlFor="sales-channel" className={ORDER_LABEL_CLASS}>Onde foi a venda?</label>
      <select
        id="sales-channel"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        {SALES_CHANNEL_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
    </div>
  );
}

export function OrderInfoSection({
  paymentMethod,
  onPaymentMethodChange,
  notes,
  onNotesChange,
  salesChannel,
  onSalesChannelChange,
  title = "Informações do pedido",
}: OrderInfoSectionProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">
        {title}
      </h2>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <PaymentMethodPicker value={paymentMethod} onChange={onPaymentMethodChange} />

        {salesChannel !== undefined && onSalesChannelChange && (
          <SalesChannelSelect value={salesChannel} onChange={onSalesChannelChange} />
        )}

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

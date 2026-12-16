import { MoneyInput } from "@/features/orders/components/order-create/MoneyInput";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { FreightQuote } from "@/features/shipping/components/freight-quote/FreightQuote";

import type { useOrderCreateForm } from "@/features/orders/hooks/useOrderCreateForm";

type OrderCreateForm = ReturnType<typeof useOrderCreateForm>;

interface OrderSummaryPanelProps {
  form: OrderCreateForm;
  /** CEP do cliente escolhido, para calcular o frete. */
  customerZip: string;
  onCancel: () => void;
}

function submitLabel(form: OrderCreateForm): string {
  if (form.editingNumber !== null) return form.isSubmitting ? "Salvando..." : "Salvar mudanças";
  return form.isSubmitting ? "Criando pedido..." : "Criar pedido";
}

/** Coluna lateral: subtotal, desconto, frete, total e botões. */
export function OrderSummaryPanel({ form, customerZip, onCancel }: OrderSummaryPanelProps) {
  const { formatCurrency, currencySymbol: symbol } = useSettings();

  return (
    <section className="sticky top-24 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Resumo do pedido</h2>

      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between gap-4 text-sm">
          <span className="text-[var(--color-text-secondary)]">Subtotal</span>
          <span className="font-medium text-[var(--color-text-primary)]">
            {formatCurrency(form.cart.subtotal)}
          </span>
        </div>

        <MoneyInput id="discount" label="Desconto" symbol={symbol} value={form.discount} onChange={form.setDiscount} />
        <MoneyInput id="shipping" label="Frete" symbol={symbol} value={form.shipping} onChange={form.setShipping} />
        <FreightQuote key={customerZip} customerZip={customerZip} lines={form.cart.items} onChoose={form.chooseShipping} />

        {form.errorMessage && (
          <div className="mb-3 rounded-lg border border-red-100 bg-red-50 p-3">
            <p className="text-sm font-medium text-red-800">Não foi possível salvar o pedido</p>
            <p className="mt-1 text-xs leading-5 text-red-700">{form.errorMessage}</p>
          </div>
        )}

        <div className="border-t border-[var(--color-border-light)] pt-4">
          <div className="flex items-center justify-between gap-4">
            <span className="text-base font-semibold text-[var(--color-text-primary)]">Total</span>
            <span className="text-xl font-bold text-[var(--color-primary)]">
              {formatCurrency(form.total)}
            </span>
          </div>
        </div>

        <div className="border-t border-[var(--color-border-light)] pt-4">
          <button
            type="submit"
            disabled={!form.canSubmit || form.isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitLabel(form)}
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-slate-50 hover:text-[var(--color-text-primary)]"
          >
            Cancelar
          </button>
        </div>
      </div>
    </section>
  );
}

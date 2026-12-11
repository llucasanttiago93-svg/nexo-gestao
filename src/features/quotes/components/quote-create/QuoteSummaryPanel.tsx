import Input from "@/components/ui/Input";
import { MoneyInput } from "@/features/orders/components/order-create/MoneyInput";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { useQuoteForm } from "@/features/quotes/hooks/useQuoteForm";

type QuoteForm = ReturnType<typeof useQuoteForm>;

/** Coluna lateral do orçamento: valores, validade e botões. */
export function QuoteSummaryPanel({ form, onCancel }: { form: QuoteForm; onCancel: () => void }) {
  const { formatCurrency, currencySymbol: symbol } = useSettings();

  return (
    <section className="sticky top-24 space-y-4 rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">Resumo do orçamento</h2>

      <div className="flex items-center justify-between gap-4 text-sm">
        <span className="text-[var(--color-text-secondary)]">Subtotal</span>
        <span className="font-medium text-[var(--color-text-primary)]">{formatCurrency(form.cart.subtotal)}</span>
      </div>

      <MoneyInput id="discount" label="Desconto" symbol={symbol} value={form.discount} onChange={form.setDiscount} />
      <MoneyInput id="shipping" label="Frete" symbol={symbol} value={form.shipping} onChange={form.setShipping} />
      <Input
        id="validUntil"
        type="date"
        label="Válido até"
        helperText="Depois dessa data o orçamento aparece como vencido."
        value={form.validUntil}
        onChange={(event) => form.setValidUntil(event.target.value)}
      />

      {form.errorMessage && (
        <div className="rounded-lg border border-red-100 bg-red-50 p-3">
          <p className="text-sm font-medium text-red-800">Não foi possível salvar o orçamento</p>
          <p className="mt-1 text-xs leading-5 text-red-700">{form.errorMessage}</p>
        </div>
      )}

      <div className="flex items-center justify-between gap-4 border-t border-[var(--color-border-light)] pt-4">
        <span className="text-base font-semibold text-[var(--color-text-primary)]">Total</span>
        <span className="text-xl font-bold text-[var(--color-primary)]">{formatCurrency(form.total)}</span>
      </div>

      <p className="text-xs leading-5 text-[var(--color-text-muted)]">O orçamento não mexe no estoque nem no financeiro. Isso só acontece quando ele vira pedido.</p>

      <button
        type="submit"
        disabled={!form.canSubmit || form.isSubmitting}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {form.isSubmitting ? "Salvando..." : "Salvar orçamento"}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-[var(--color-border)] bg-white px-4 text-sm font-medium text-[var(--color-text-secondary)] transition hover:bg-slate-50"
      >
        Cancelar
      </button>
    </section>
  );
}

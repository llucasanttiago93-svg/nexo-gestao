import { ArrowLeft } from "lucide-react";

import { CustomerSection } from "@/features/orders/components/order-create/CustomerSection";
import { OrderInfoSection } from "@/features/orders/components/order-create/OrderInfoSection";
import { ProductsSection } from "@/features/orders/components/order-create/ProductsSection";
import { QuoteSummaryPanel } from "@/features/quotes/components/quote-create/QuoteSummaryPanel";
import { useQuoteForm } from "@/features/quotes/hooks/useQuoteForm";

import type { OrderCreateData } from "@/features/orders/orders.types";

export function QuoteCreateForm({ data, onCancel }: { data: OrderCreateData; onCancel: () => void }) {
  const form = useQuoteForm(data.products);

  return (
    <form onSubmit={form.handleSubmit} className="space-y-5 sm:space-y-6">
      <div>
        <button
          type="button"
          onClick={onCancel}
          className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] transition hover:text-[var(--color-text-primary)]"
        >
          <ArrowLeft size={17} />
          Voltar para orçamentos
        </button>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">Novo orçamento</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Monte a proposta para o cliente. Se ele aprovar, é só transformar em pedido.
        </p>
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <CustomerSection customers={data.customers} value={form.customerId} onChange={form.setCustomerId} />
          <ProductsSection cart={form.cart} />
          <OrderInfoSection
            paymentMethod={form.paymentMethod}
            onPaymentMethodChange={form.setPaymentMethod}
            notes={form.notes}
            onNotesChange={form.setNotes}
            title="Informações do orçamento"
          />
        </div>
        <aside>
          <QuoteSummaryPanel form={form} onCancel={onCancel} />
        </aside>
      </div>
    </form>
  );
}

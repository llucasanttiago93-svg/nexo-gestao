import { ArrowLeft } from "lucide-react";

import { CustomerSection } from "@/features/orders/components/order-create/CustomerSection";
import { OrderInfoSection } from "@/features/orders/components/order-create/OrderInfoSection";
import { OrderSummaryPanel } from "@/features/orders/components/order-create/OrderSummaryPanel";
import { ProductsSection } from "@/features/orders/components/order-create/ProductsSection";
import { useOrderCreateForm } from "@/features/orders/hooks/useOrderCreateForm";

import type { OrderCreateData } from "@/features/orders/orders.types";

interface OrderCreateFormProps {
  data: OrderCreateData;
  onCancel: () => void;
}

export function OrderCreateForm({ data, onCancel }: OrderCreateFormProps) {
  const form = useOrderCreateForm(data.products);

  return (
    <form onSubmit={form.handleSubmit} className="space-y-5 sm:space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[var(--color-text-secondary)] transition hover:text-[var(--color-text-primary)]"
          >
            <ArrowLeft size={17} />
            Voltar para pedidos
          </button>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            {form.isCopy ? "Repetir pedido" : "Novo pedido"}
          </h1>

          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {form.isCopy
              ? "Já preenchemos com o cliente e os produtos do pedido anterior, com o preço de hoje. Confira e salve."
              : "Escolha o cliente, adicione os produtos e salve. O estoque baixa quando o pedido é salvo."}
          </p>
          {form.copyWarnings.length > 0 && (
            <ul role="alert" className="mt-3 list-disc rounded-lg bg-amber-50 py-2 pl-8 pr-3 text-sm text-amber-800">
              {form.copyWarnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          )}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <CustomerSection
            customers={data.customers}
            value={form.customerId}
            onChange={form.setCustomerId}
          />

          <ProductsSection cart={form.cart} />

          <OrderInfoSection
            paymentMethod={form.paymentMethod}
            onPaymentMethodChange={form.setPaymentMethod}
            salesChannel={form.salesChannel}
            onSalesChannelChange={form.setSalesChannel}
            notes={form.notes}
            onNotesChange={form.setNotes}
          />
        </div>

        <aside>
          <OrderSummaryPanel form={form} onCancel={onCancel} />
        </aside>
      </div>
    </form>
  );
}

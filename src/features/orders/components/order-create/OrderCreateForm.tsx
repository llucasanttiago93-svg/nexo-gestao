
import { CustomerSection } from "@/features/orders/components/order-create/CustomerSection";
import { OrderInfoSection } from "@/features/orders/components/order-create/OrderInfoSection";
import { OrderSummaryPanel } from "@/features/orders/components/order-create/OrderSummaryPanel";
import { ProductsSection } from "@/features/orders/components/order-create/ProductsSection";
import { useOrderCreateForm, type OrderEditTarget } from "@/features/orders/hooks/useOrderCreateForm";

import type { OrderCreateData } from "@/features/orders/orders.types";

interface OrderCreateFormProps {
  data: OrderCreateData;
  onCancel: () => void;
  /** Pedido em aberto a editar (a tela abre preenchida e salva no mesmo pedido). */
  edit?: OrderEditTarget;
}

function headerText(form: { isCopy: boolean; editingNumber: number | null }) {
  if (form.editingNumber !== null) {
    return { title: `Editar pedido #${form.editingNumber}`, description: "Mude o que precisar e salve. O estoque e a conta a receber acompanham." };
  }
  if (form.isCopy) return { title: "Repetir pedido", description: "Mesmo cliente e produtos do pedido anterior, com o preço de hoje. Confira e salve." };
  return { title: "Novo pedido", description: "Escolha o cliente e os produtos; o estoque baixa ao salvar." };
}

export function OrderCreateForm({ data, onCancel, edit }: OrderCreateFormProps) {
  const form = useOrderCreateForm(data.products, edit);
  const header = headerText(form);

  return (
    <form onSubmit={form.handleSubmit} className="space-y-5 sm:space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)] sm:text-3xl">
            {header.title}
          </h1>

          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            {header.description}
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
          <OrderSummaryPanel
            form={form}
            customerZip={data.customers.find((customer) => customer.id === form.customerId)?.zipCode ?? ""}
            onCancel={onCancel}
          />
        </aside>
      </div>
    </form>
  );
}

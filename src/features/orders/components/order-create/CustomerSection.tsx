import { ShoppingCart } from "lucide-react";

import { OrderSectionHeader } from "@/features/orders/components/order-create/OrderSectionHeader";
import {
  ORDER_LABEL_CLASS,
  ORDER_SELECT_CLASS,
} from "@/features/orders/components/order-create/order-create.styles";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";

interface CustomerSectionProps {
  customers: OrderCreateCustomer[];
  value: string;
  onChange: (customerId: string) => void;
}

export function CustomerSection({ customers, value, onChange }: CustomerSectionProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <OrderSectionHeader
        icon={ShoppingCart}
        iconClassName="bg-blue-50 text-blue-600"
        title="Cliente"
        description="Selecione quem está realizando o pedido."
      />

      <div className="mt-5">
        <label htmlFor="customer" className={ORDER_LABEL_CLASS}>Cliente</label>

        <select
          id="customer"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={ORDER_SELECT_CLASS}
          required
        >
          <option value="">Selecione um cliente</option>

          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
              {customer.phone ? ` — ${customer.phone}` : ""}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}

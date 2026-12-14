import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";

import { CustomerPicker } from "@/features/orders/components/customer-picker/CustomerPicker";
import { OrderSectionHeader } from "@/features/orders/components/order-create/OrderSectionHeader";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";

interface CustomerSectionProps {
  customers: OrderCreateCustomer[];
  value: string;
  onChange: (customerId: string) => void;
}

export function CustomerSection({ customers, value, onChange }: CustomerSectionProps) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <OrderSectionHeader icon={ShoppingCart} iconClassName="bg-blue-50 text-blue-600" title="Cliente" description="Digite o nome, o telefone ou o CPF para achar o cliente." />

      <div className="mt-5">
        <CustomerPicker
          customers={customers}
          value={value}
          onChange={onChange}
          notFound={<Link to="/customers/new" target="_blank" className="font-medium text-blue-600 hover:underline">Cadastrar cliente (abre em outra aba)</Link>}
          emptyHint={customers.length === 0 ? "Você ainda não tem clientes. Cadastre o primeiro em Clientes." : undefined}
        />
      </div>
    </section>
  );
}

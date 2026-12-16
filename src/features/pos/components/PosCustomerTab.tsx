import { CustomerPicker } from "@/features/orders/components/customer-picker/CustomerPicker";
import { PosCustomerCredit } from "@/features/pos/components/PosCustomerCredit";
import { PosCustomerEditModal } from "@/features/pos/components/PosCustomerEditModal";
import { PosQuickCustomerModal } from "@/features/pos/components/PosQuickCustomerModal";
import { POS_LABEL } from "@/features/pos/components/pos.styles";
import { usePosCustomerEdit } from "@/features/pos/hooks/usePosCustomerEdit";
import { usePosQuickCustomer } from "@/features/pos/hooks/usePosQuickCustomer";
import { formatDocument } from "@/utils/documents";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosCustomerTabProps {
  checkout: PosCheckout;
  customers: OrderCreateCustomer[];
}

function InfoField({ label, value, wide = false }: { label: string; value: string | null | undefined; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-3" : ""}>
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      <p className="flex min-h-11 items-center rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-900">{value || <span className="text-slate-400">Não informado</span>}</p>
    </div>
  );
}

/** Dados do cliente escolhido (documento, telefone, CEP e endereço): escondidos até clicar em "Ver dados". */
function CustomerInfo({ customer }: { customer: OrderCreateCustomer }) {
  return (
    <details className="group">
      <summary className="inline-flex min-h-10 cursor-pointer list-none items-center text-sm font-medium text-blue-700 hover:underline">
        <span className="group-open:hidden">Ver dados do cliente</span>
        <span className="hidden group-open:inline">Esconder dados</span>
      </summary>
      <div className="mt-2 grid gap-3 sm:grid-cols-3">
      <InfoField label="CPF ou CNPJ" value={customer.document ? formatDocument(customer.document) : null} />
      <InfoField label="Telefone" value={customer.phone} />
      <InfoField label="CEP" value={customer.zipCode} />
      <InfoField label="Endereço" value={customer.address} wide />
      </div>
    </details>
  );
}

/** Aba Cliente: quem compra. Sem cliente, a venda sai como consumidor final. */
export function PosCustomerTab({ checkout, customers }: PosCustomerTabProps) {
  const quick = usePosQuickCustomer(checkout.setCustomerId);
  const edit = usePosCustomerEdit(checkout.customerId);
  const customer = customers.find((item) => item.id === checkout.customerId);

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between">
          <span className={POS_LABEL}>Nome do cliente</span>
          <button type="button" onClick={quick.show} className="mb-1 text-xs font-medium text-blue-700 hover:underline">+ Cadastrar cliente</button>
        </div>
        <CustomerPicker
          customers={customers}
          value={checkout.customerId}
          onChange={checkout.setCustomerId}
          notFound={<button type="button" onClick={quick.show} className="font-medium text-blue-700 hover:underline">Cadastrar agora</button>}
          emptyHint="Em branco, a venda sai como consumidor final."
          onEdit={edit.show}
        />
      </div>
      {customer && <CustomerInfo key={customer.id} customer={customer} />}
      <PosCustomerCredit customerId={checkout.customerId} />
      <PosQuickCustomerModal quick={quick} />
      <PosCustomerEditModal key={checkout.customerId} edit={edit} />
    </div>
  );
}

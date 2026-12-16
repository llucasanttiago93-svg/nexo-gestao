import { CustomerPicker } from "@/features/orders/components/customer-picker/CustomerPicker";
import { SALES_CHANNEL_OPTIONS } from "@/features/orders/orders.constants";
import { PosCustomerCredit } from "@/features/pos/components/PosCustomerCredit";
import { PosQuickCustomerModal } from "@/features/pos/components/PosQuickCustomerModal";
import { POS_FIELD, POS_LABEL } from "@/features/pos/components/pos.styles";
import { usePosQuickCustomer } from "@/features/pos/hooks/usePosQuickCustomer";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";
import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosCustomerTabProps {
  checkout: PosCheckout;
  customers: OrderCreateCustomer[];
}

/** Aba Cliente: quem compra, onde foi a venda e a observação. */
export function PosCustomerTab({ checkout, customers }: PosCustomerTabProps) {
  const quick = usePosQuickCustomer(checkout.setCustomerId);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <span className={POS_LABEL}>Cliente</span>
          <button type="button" onClick={quick.show} className="mb-1 text-xs font-medium text-blue-700 hover:underline">+ Novo cliente</button>
        </div>
        <CustomerPicker
          customers={customers}
          value={checkout.customerId}
          onChange={checkout.setCustomerId}
          notFound={<button type="button" onClick={quick.show} className="font-medium text-blue-700 hover:underline">Cadastrar agora</button>}
          emptyHint="Sem cliente, a venda sai como consumidor final."
        />
        <PosCustomerCredit customerId={checkout.customerId} />
        <PosQuickCustomerModal quick={quick} />
      </div>

      <div>
        <label htmlFor="pos-channel" className={POS_LABEL}>Onde foi a venda?</label>
        <select id="pos-channel" value={checkout.salesChannel} onChange={(event) => checkout.setSalesChannel(event.target.value)} className={POS_FIELD}>
          <option value="">Não informado</option>
          {SALES_CHANNEL_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="pos-notes" className={POS_LABEL}>Observação <span className="font-normal text-slate-400">(opcional)</span></label>
        <textarea id="pos-notes" rows={3} value={checkout.notes} onChange={(event) => checkout.setNotes(event.target.value)}
          placeholder="Ex.: entregar depois das 14h, embrulhar para presente"
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
      </div>
    </div>
  );
}

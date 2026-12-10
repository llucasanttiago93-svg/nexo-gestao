import { PosPaymentMethods } from "@/features/pos/components/PosPaymentMethods";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderCreateCustomer } from "@/features/orders/orders.types";
import type { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosCheckoutPanelProps {
  checkout: ReturnType<typeof usePosCheckout>;
  subtotal: number;
  hasItems: boolean;
  customers: OrderCreateCustomer[];
}

const FIELD = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const LABEL = "mb-1.5 block text-sm font-medium text-slate-700";

function TotalRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "text-lg font-bold text-slate-900" : "text-sm text-slate-600"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

/** Cliente, desconto, forma de pagamento, totais e o botão de finalizar. */
export function PosCheckoutPanel({ checkout, subtotal, hasItems, customers }: PosCheckoutPanelProps) {
  const { formatCurrency } = useSettings();

  return (
    <div className="space-y-4">
      <label className="block">
        <span className={LABEL}>Cliente</span>
        <select value={checkout.customerId} onChange={(e) => checkout.setCustomerId(e.target.value)} className={FIELD}>
          <option value="">Consumidor final</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>{customer.name}</option>
          ))}
        </select>
      </label>

      <div>
        <span className={LABEL}>Forma de pagamento</span>
        <PosPaymentMethods value={checkout.paymentMethod} onChange={checkout.setPaymentMethod} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <label className="block">
          <span className={LABEL}>Desconto</span>
          <input inputMode="decimal" placeholder="0,00" value={checkout.discountText}
            onChange={(e) => checkout.setDiscountText(e.target.value)} className={FIELD} />
        </label>
        {checkout.isCash && (
          <label className="block">
            <span className={LABEL}>Valor recebido</span>
            <input inputMode="decimal" placeholder="0,00" value={checkout.receivedText}
              onChange={(e) => checkout.setReceivedText(e.target.value)} className={FIELD} />
          </label>
        )}
      </div>

      <div className="space-y-1.5 border-t border-slate-100 pt-4">
        <TotalRow label="Subtotal" value={formatCurrency(subtotal)} />
        <TotalRow label="Total" value={formatCurrency(checkout.total)} strong />
        {checkout.change !== null && <TotalRow label="Troco" value={formatCurrency(checkout.change)} />}
      </div>

      {checkout.error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{checkout.error}</p>
      )}

      <button
        type="button"
        disabled={!hasItems || checkout.isFinishing}
        onClick={checkout.finish}
        className="h-12 w-full rounded-xl bg-green-600 text-base font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {checkout.isFinishing ? "Finalizando..." : "Finalizar venda"}
      </button>
    </div>
  );
}

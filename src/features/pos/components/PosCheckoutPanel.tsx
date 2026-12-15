import { Trash2 } from "lucide-react";
import type { RefObject } from "react";

import { CustomerPicker } from "@/features/orders/components/customer-picker/CustomerPicker";
import { PosCustomerCredit } from "@/features/pos/components/PosCustomerCredit";
import { PosOnAccountFields } from "@/features/pos/components/PosOnAccountFields";
import { PosQuickCustomerModal } from "@/features/pos/components/PosQuickCustomerModal";
import { PosShippingField } from "@/features/pos/components/PosShippingField";
import { PosPaymentMethods } from "@/features/pos/components/PosPaymentMethods";
import { usePosQuickCustomer } from "@/features/pos/hooks/usePosQuickCustomer";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderCreateCustomer, OrderCreateItem } from "@/features/orders/orders.types";
import type { usePosCheckout } from "@/features/pos/hooks/usePosCheckout";

interface PosCheckoutPanelProps {
  checkout: ReturnType<typeof usePosCheckout>;
  subtotal: number;
  items: OrderCreateItem[];
  hasItems: boolean;
  canSell: boolean;
  customers: OrderCreateCustomer[];
  discountRef: RefObject<HTMLInputElement | null>;
  onFinish: () => void;
}

const FIELD = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const LABEL = "mb-1.5 block text-sm font-medium text-slate-700";

function TotalRow({ label, value, tone = "normal" }: { label: string; value: string; tone?: "normal" | "strong" | "good" | "warn" }) {
  const styles = { normal: "text-sm text-slate-600", strong: "text-2xl font-bold text-slate-900", good: "text-base font-semibold text-green-700", warn: "text-base font-semibold text-amber-700" };
  return (
    <div className={`flex items-baseline justify-between ${styles[tone]}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function CustomerField({ checkout, customers }: Pick<PosCheckoutPanelProps, "checkout" | "customers">) {
  const quick = usePosQuickCustomer(checkout.setCustomerId);
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className={LABEL}>Cliente</span>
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
  );
}

function DiscountField({ checkout, discountRef }: Pick<PosCheckoutPanelProps, "checkout" | "discountRef">) {
  return (
    <div>
      <span className={LABEL}>Desconto <span className="font-normal text-slate-400">(F4)</span></span>
      <div className="flex gap-2">
        <input ref={discountRef} inputMode="decimal" placeholder="0" aria-label="Desconto" value={checkout.discountText}
          onChange={(e) => checkout.setDiscountText(e.target.value)} className={FIELD} />
        <div className="flex shrink-0 overflow-hidden rounded-lg border border-slate-200">
          {(["value", "percent"] as const).map((mode) => (
            <button key={mode} type="button" aria-pressed={checkout.discountMode === mode} onClick={() => checkout.setDiscountMode(mode)}
              className={`w-11 text-sm font-medium ${checkout.discountMode === mode ? "bg-slate-900 text-white" : "bg-white text-slate-600"}`}>
              {mode === "value" ? "R$" : "%"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Cliente, desconto, pagamento, totais e os botões de finalizar e cancelar. */
export function PosCheckoutPanel({ checkout, subtotal, items, hasItems, canSell, customers, discountRef, onFinish }: PosCheckoutPanelProps) {
  const { formatCurrency } = useSettings();
  const customerZip = customers.find((customer) => customer.id === checkout.customerId)?.zipCode ?? "";

  return (
    <div className="space-y-4">
      <CustomerField checkout={checkout} customers={customers} />

      <DiscountField checkout={checkout} discountRef={discountRef} />

      <PosShippingField checkout={checkout} items={items} customerZip={customerZip} />

      <div>
        <span className={LABEL}>Pagamento</span>
        <PosPaymentMethods rows={checkout.rows} onMethod={checkout.setMethod} onUpdate={checkout.updateRow} onAdd={checkout.addRow} onRemove={checkout.removeRow} />
      </div>

      <PosOnAccountFields checkout={checkout} />

      <div className="space-y-1.5 border-t border-slate-100 pt-4">
        <TotalRow label="Subtotal" value={formatCurrency(subtotal)} />
        {checkout.discount > 0 && <TotalRow label="Desconto" value={`- ${formatCurrency(checkout.discount)}`} />}
        {checkout.shipping > 0 && <TotalRow label="Frete" value={formatCurrency(checkout.shipping)} />}
        <TotalRow label="Total" value={formatCurrency(checkout.total)} tone="strong" />
        {hasItems && checkout.remaining > 0 && <TotalRow label="Falta receber" value={formatCurrency(checkout.remaining)} tone="warn" />}
        {checkout.change > 0 && <TotalRow label="Troco" value={formatCurrency(checkout.change)} tone="good" />}
      </div>

      <input placeholder="Observação da venda (opcional)" aria-label="Observação da venda" value={checkout.notes}
        onChange={(e) => checkout.setNotes(e.target.value)} className={FIELD} />

      {checkout.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{checkout.error}</p>}

      <button type="button" disabled={!hasItems || !canSell || checkout.isFinishing} onClick={onFinish}
        className="h-14 w-full rounded-xl bg-green-600 text-lg font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50">
        {checkout.isFinishing ? "Finalizando..." : "Finalizar venda (F9)"}
      </button>

      {hasItems && (
        <button type="button" onClick={() => window.confirm("Limpar a venda atual? Os produtos saem do carrinho.") && checkout.cancelSale()} className="inline-flex w-full items-center justify-center gap-2 rounded-lg py-2 text-sm text-slate-500 hover:bg-slate-50 hover:text-red-700">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Cancelar esta venda (limpar tudo)
        </button>
      )}
    </div>
  );
}

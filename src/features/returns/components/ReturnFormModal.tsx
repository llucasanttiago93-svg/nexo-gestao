import Button from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { useReturnForm } from "@/features/returns/hooks/useReturnForm";
import { REFUND_OPTIONS } from "@/features/returns/returns.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { OrderDetails } from "@/features/orders/orders.types";
import type { OrderReturn } from "@/features/returns/returns.types";

interface ReturnFormModalProps {
  open: boolean;
  order: OrderDetails;
  returns: OrderReturn[];
  onClose: () => void;
}

type Form = ReturnType<typeof useReturnForm>;

function ItemsToReturn({ order, form }: { order: OrderDetails; form: Form }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-800">O que voltou?</p>
        <button type="button" onClick={form.returnAll} className="text-sm font-medium text-blue-700 hover:underline">Devolver tudo</button>
      </div>
      {order.items.map((item) => {
        const max = form.returnable.get(item.id) ?? 0;
        return (
          <label key={item.id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-slate-800">{item.productName}</span>
              <span className="text-xs text-slate-500">Vendidos {item.quantity} · pode devolver {max}</span>
            </span>
            <input type="number" min={0} max={max} disabled={max === 0} value={form.quantities[item.id] ?? 0}
              onChange={(e) => form.setQuantity(item.id, Math.max(0, Number(e.target.value) || 0))}
              className="h-9 w-20 rounded-lg border border-slate-200 px-2 text-right disabled:bg-slate-50" aria-label={`Quantidade devolvida de ${item.productName}`} />
          </label>
        );
      })}
    </div>
  );
}

function RefundChoice({ form }: { form: Form }) {
  return (
    <div className="space-y-2" role="radiogroup" aria-label="Como fica o dinheiro">
      <p className="text-sm font-semibold text-slate-800">E o dinheiro?</p>
      {!form.canRefund && <p className="text-xs text-amber-700">Pedido com valor em aberto: só dá para registrar como troca.</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {REFUND_OPTIONS.map((option) => {
          const disabled = option.value !== "none" && !form.canRefund;
          const active = form.refundMethod === option.value;
          return (
            <button key={option.value} type="button" role="radio" aria-checked={active} disabled={disabled} onClick={() => form.setRefundMethod(option.value)}
              className={`rounded-lg border p-3 text-left text-sm transition disabled:opacity-40 ${active ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 hover:bg-slate-50"}`}>
              <span className="block font-semibold text-slate-900">{option.title}</span>
              <span className="block text-xs text-slate-500">{option.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ReturnFields({ order, returns, onClose }: Omit<ReturnFormModalProps, "open">) {
  const form = useReturnForm(order, returns, onClose);
  const { formatCurrency } = useSettings();

  return (
    <div className="space-y-5">
      <ItemsToReturn order={order} form={form} />
      <RefundChoice form={form} />
      <input value={form.reason} onChange={(e) => form.setReason(e.target.value)} placeholder="Motivo (opcional). Ex.: tamanho errado"
        aria-label="Motivo da devolução" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
      <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
        Valor das mercadorias: <strong>{formatCurrency(form.amount)}</strong>
        {form.refundMethod === "none" ? " (use como desconto na venda nova)." : " (sai do saldo da conta)."} O estoque volta sozinho.
      </p>
      {form.error && <InlineAlert message={form.error} />}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Voltar</Button>
        <Button onClick={form.submit} loading={form.isSaving}>Registrar devolução</Button>
      </div>
    </div>
  );
}

/** Janela de devolução/troca de itens de um pedido. */
export function ReturnFormModal({ open, ...props }: ReturnFormModalProps) {
  return (
    <Modal open={open} onClose={props.onClose} title={`Devolução do pedido #${props.order.orderNumber}`} description="Escolha os itens que voltaram e como fica o dinheiro." size="lg">
      {open && <ReturnFields {...props} />}
    </Modal>
  );
}

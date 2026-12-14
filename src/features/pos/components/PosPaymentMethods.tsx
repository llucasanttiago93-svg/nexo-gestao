import { Plus, X } from "lucide-react";

import { POS_METHOD_LABELS, POS_PAYMENT_METHODS } from "@/features/pos/pos.constants";

import type { PaymentRowState } from "@/features/pos/hooks/usePosCheckout";
import type { PosPaymentMethod } from "@/features/pos/pos.types";

interface PosPaymentMethodsProps {
  rows: PaymentRowState[];
  onMethod: (method: PosPaymentMethod) => void;
  onUpdate: (id: number, patch: Partial<PaymentRowState>) => void;
  onAdd: () => void;
  onRemove: (id: number) => void;
}

const FIELD = "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/** Uma forma de pagamento (botões grandes) ou várias (pagamento dividido). */
export function PosPaymentMethods({ rows, onMethod, onUpdate, onAdd, onRemove }: PosPaymentMethodsProps) {
  const split = rows.length > 1;

  return (
    <div className="space-y-2">
      {!split && (
        <div className="grid grid-cols-2 gap-2">
          {POS_PAYMENT_METHODS.map((method) => (
            <button
              key={method.value}
              type="button"
              onClick={() => onMethod(method.value)}
              aria-pressed={rows[0].method === method.value}
              className={`flex h-11 items-center justify-between rounded-lg border px-3 text-sm font-medium transition last:col-span-2 ${
                rows[0].method === method.value ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {method.label}
              <span className="text-[10px] font-normal text-slate-400">{method.key}</span>
            </button>
          ))}
        </div>
      )}

      {rows.map((row, index) => (split || row.method === "cash") && (
        <div key={row.id} className="flex items-center gap-2">
          {split && (
            <select
              aria-label={`Forma de pagamento ${index + 1}`}
              value={row.method}
              onChange={(event) => onUpdate(row.id, { method: event.target.value as PosPaymentMethod })}
              className={`${FIELD} w-32 shrink-0`}
            >
              {POS_PAYMENT_METHODS.map((method) => (
                <option key={method.value} value={method.value}>
                  {POS_METHOD_LABELS[method.value]}
                </option>
              ))}
            </select>
          )}
          <input
            inputMode="decimal"
            aria-label={row.method === "cash" ? "Valor recebido em dinheiro" : `Valor em ${POS_METHOD_LABELS[row.method]}`}
            placeholder={row.method === "cash" && !split ? "Valor recebido (para o troco)" : "Em branco = o que falta"}
            value={row.amountText}
            onChange={(event) => onUpdate(row.id, { amountText: event.target.value })}
            className={FIELD}
          />
          {split && (
            <button type="button" aria-label="Tirar esta forma" onClick={() => onRemove(row.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      ))}

      <button type="button" onClick={onAdd} className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline">
        <Plus className="h-4 w-4" aria-hidden="true" />
        {split ? "Mais uma forma" : "Dividir pagamento (ex.: parte no cartão, parte em dinheiro)"}
      </button>
    </div>
  );
}

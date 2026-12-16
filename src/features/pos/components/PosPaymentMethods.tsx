import { Plus, X } from "lucide-react";

import { PosOnAccountFields } from "@/features/pos/components/PosOnAccountFields";
import { POS_METHOD_LABELS, POS_PAYMENT_METHODS } from "@/features/pos/pos.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosCheckout } from "@/features/pos/hooks/usePosCheckout";
import type { PosPaymentMethod } from "@/features/pos/pos.types";

const FIELD = "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

/** Lista de formas: um clique escolhe. */
export function PosMethodPicker({ onPick }: { onPick: (method: PosPaymentMethod) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {POS_PAYMENT_METHODS.map((method) => (
        <button key={method.value} type="button" onClick={() => onPick(method.value)} title={`${method.label} (${method.key})`}
          className="flex h-14 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50">
          {method.label}
        </button>
      ))}
    </div>
  );
}

/** Uma forma escolhida: só o que ela precisa (troco no dinheiro, vencimento no fiado). */
function SingleMethod({ checkout }: { checkout: PosCheckout }) {
  const { formatCurrency } = useSettings();
  const row = checkout.rows[0];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl border border-blue-600 bg-blue-50 px-3 py-3">
        <span className="text-sm text-blue-900">
          <strong>{POS_METHOD_LABELS[row.method]}</strong> · {formatCurrency(checkout.total)}
        </span>
        <button type="button" onClick={checkout.changeMethod} className="text-sm font-medium text-blue-700 hover:underline">Trocar</button>
      </div>

      {row.method === "cash" && (
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-700">Quanto o cliente deu? <span className="font-normal text-slate-400">(para o troco)</span></span>
          <input autoFocus inputMode="decimal" placeholder="Em branco = valor exato" value={row.amountText}
            onChange={(event) => checkout.updateRow(row.id, { amountText: event.target.value })} className={FIELD} />
        </label>
      )}
      <PosOnAccountFields checkout={checkout} />

      <button type="button" onClick={checkout.addRow} className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Dividir em duas formas (ex.: parte no cartão, parte em dinheiro)
      </button>
    </div>
  );
}

/** Pagamento dividido: uma linha por forma, a primeira em branco recebe o que falta. */
function SplitMethods({ checkout }: { checkout: PosCheckout }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-700">Pagamento dividido</span>
        <button type="button" onClick={checkout.changeMethod} className="text-sm font-medium text-blue-700 hover:underline">Voltar para uma forma</button>
      </div>
      {checkout.rows.map((row, index) => (
        <div key={row.id} className="flex items-center gap-2">
          <select aria-label={`Forma de pagamento ${index + 1}`} value={row.method}
            onChange={(event) => checkout.updateRow(row.id, { method: event.target.value as PosPaymentMethod })} className={`${FIELD} w-32 shrink-0`}>
            {POS_PAYMENT_METHODS.map((method) => <option key={method.value} value={method.value}>{POS_METHOD_LABELS[method.value]}</option>)}
          </select>
          <input inputMode="decimal" aria-label={`Valor em ${POS_METHOD_LABELS[row.method]}`} placeholder="Em branco = o que falta"
            value={row.amountText} onChange={(event) => checkout.updateRow(row.id, { amountText: event.target.value })} className={FIELD} />
          <button type="button" aria-label="Tirar esta forma" onClick={() => checkout.removeRow(row.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button type="button" onClick={checkout.addRow} className="inline-flex items-center gap-1 text-sm font-medium text-blue-700 hover:underline">
        <Plus className="h-4 w-4" aria-hidden="true" /> Mais uma forma
      </button>
      <PosOnAccountFields checkout={checkout} />
    </div>
  );
}

/** Forma escolhida: uma só ou dividida. */
export function PosChosenPayment({ checkout }: { checkout: PosCheckout }) {
  return checkout.rows.length > 1 ? <SplitMethods checkout={checkout} /> : <SingleMethod checkout={checkout} />;
}

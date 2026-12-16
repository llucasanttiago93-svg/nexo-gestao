import { Trash2 } from "lucide-react";

import { POS_FIELD } from "@/features/pos/components/pos.styles";
import { POS_PAYMENT_METHODS } from "@/features/pos/pos.constants";
import { daysUntil } from "@/features/pos/pos.installments.rules";

import type { InstallmentRowState, PosInstallments } from "@/features/pos/hooks/usePosInstallments";
import type { PosPaymentMethod } from "@/features/pos/pos.types";

interface PosInstallmentRowProps {
  row: InstallmentRowState;
  index: number;
  /** Valor que a parcela em branco vai receber (divide o que falta). */
  autoAmount: number;
  installments: PosInstallments;
}

const SMALL_LABEL = "mb-1 block text-xs font-medium text-slate-500";

/** Uma parcela: Dias, Data, Valor, Forma de pagamento e Observação (como no Bling). */
export function PosInstallmentRow({ row, index, autoAmount, installments }: PosInstallmentRowProps) {
  const id = `pos-parcel-${row.id}`;
  const many = installments.rows.length > 1;
  return (
    <li className="space-y-2 rounded-lg border border-slate-200 p-3">
      {many && (
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-700">Parcela {index + 1}</span>
          <button type="button" onClick={() => installments.remove(row.id)} aria-label={`Tirar a parcela ${index + 1}`} title="Tirar parcela"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 @xl:grid-cols-[5rem_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.3fr)]">
        <div>
          <label htmlFor={`${id}-days`} className={SMALL_LABEL}>Dias</label>
          <input id={`${id}-days`} type="number" min="0" inputMode="numeric" value={daysUntil(installments.today, row.dueDate)}
            onChange={(event) => installments.setDays(row.id, event.target.value)} className={POS_FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-date`} className={SMALL_LABEL}>Data</label>
          <input id={`${id}-date`} type="date" min={installments.today} value={row.dueDate}
            onChange={(event) => installments.setDate(row.id, event.target.value || installments.today)} className={POS_FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-amount`} className={SMALL_LABEL}>Valor (R$)</label>
          <input id={`${id}-amount`} inputMode="decimal" value={row.amountText} placeholder={autoAmount.toFixed(2).replace(".", ",")}
            onChange={(event) => installments.setAmount(row.id, event.target.value)} className={POS_FIELD} />
        </div>
        <div>
          <label htmlFor={`${id}-method`} className={SMALL_LABEL}>Forma de pagamento</label>
          <select id={`${id}-method`} value={row.method} onChange={(event) => installments.setMethod(row.id, event.target.value as PosPaymentMethod)} className={POS_FIELD}>
            {POS_PAYMENT_METHODS.map((method) => <option key={method.value} value={method.value}>{method.label}</option>)}
          </select>
        </div>
      </div>
      <input aria-label={`Observação da parcela ${index + 1}`} placeholder="Observação (opcional)" maxLength={200} value={row.notes}
        onChange={(event) => installments.setNotes(row.id, event.target.value)} className={POS_FIELD} />
    </li>
  );
}

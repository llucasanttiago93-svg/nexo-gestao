import { Plus } from "lucide-react";

import { PosInstallmentRow } from "@/features/pos/components/PosInstallmentRow";
import { Box, Value } from "@/features/pos/components/PosPaymentTotals";
import { POS_FIELD } from "@/features/pos/components/pos.styles";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosInstallments } from "@/features/pos/hooks/usePosInstallments";

/** Só quando alguma parcela é em dinheiro: quanto o cliente deu e o troco. */
function CashReceived({ installments }: { installments: PosInstallments }) {
  const { formatCurrency } = useSettings();
  return (
    <div className="grid grid-cols-2 gap-3 rounded-lg bg-green-50/60 p-3">
      <Box label="Recebido em dinheiro">
        <input inputMode="decimal" placeholder="Valor exato" value={installments.receivedText} aria-label="Recebido em dinheiro"
          onChange={(event) => installments.setReceivedText(event.target.value)} className={POS_FIELD} />
      </Box>
      <Box label="Troco"><Value value={formatCurrency(installments.change)} tone={installments.change > 0 ? "text-green-700" : "text-slate-900"} /></Box>
    </div>
  );
}

/** Parcelas da venda e o botão para adicionar outra. Valor em branco divide o que falta. */
export function PosInstallmentsSection({ installments, total }: { installments: PosInstallments; total: number }) {
  const { formatCurrency } = useSettings();
  const sum = Math.round(installments.installments.reduce((acc, item) => acc + item.amount, 0) * 100) / 100;
  const difference = Math.round((total - sum) * 100) / 100;

  return (
    <section aria-label="Parcelas" className="space-y-2">
      <h3 className="text-sm font-semibold text-slate-900">Pagamento</h3>
      <ul className="space-y-2">
        {installments.rows.map((row, index) => (
          <PosInstallmentRow key={row.id} row={row} index={index} autoAmount={installments.installments[index]?.amount ?? 0} installments={installments} />
        ))}
      </ul>
      {installments.hasCash && <CashReceived installments={installments} />}
      {difference !== 0 && (
        <p className="text-sm font-medium text-amber-700">
          {difference > 0 ? `Falta colocar ${formatCurrency(difference)} nas parcelas.` : `As parcelas passam ${formatCurrency(-difference)} do total.`}
        </p>
      )}
      <button type="button" onClick={installments.add} className="inline-flex h-10 items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline">
        <Plus className="h-4 w-4" aria-hidden="true" /> Adicionar outra parcela
      </button>
    </section>
  );
}

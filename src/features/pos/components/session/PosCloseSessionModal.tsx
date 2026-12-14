import { useState } from "react";

import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { Modal } from "@/components/ui/Modal";
import { POS_METHOD_LABELS } from "@/features/pos/pos.constants";
import { useSettings } from "@/features/settings/hooks/useSettings";
import { parseBrazilianDecimal } from "@/utils/decimal";

import type { PosPaymentMethod, PosSession, PosSessionSummary } from "@/features/pos/pos.types";

interface PosCloseSessionModalProps {
  open: boolean;
  session: PosSession;
  summary: PosSessionSummary | null;
  error: string | null;
  isSaving: boolean;
  onConfirm: (countedText: string, notes: string) => void;
  onClose: () => void;
}

function Line({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between py-1 text-sm ${strong ? "font-semibold text-slate-900" : "text-slate-600"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

/** Diferença entre o contado e o esperado, em palavras simples. */
function DifferenceNotice({ counted, expected }: { counted: number; expected: number }) {
  const { formatCurrency } = useSettings();
  const difference = Math.round((counted - expected) * 100) / 100;
  if (difference === 0) return <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">O dinheiro bate certinho.</p>;
  return difference > 0 ? (
    <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">Sobrando {formatCurrency(difference)} na gaveta. Confira se faltou registrar alguma venda ou reforço.</p>
  ) : (
    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">Faltando {formatCurrency(-difference)} na gaveta. Confira o troco dado e se faltou registrar alguma retirada.</p>
  );
}

const EMPTY_TOTALS: Omit<PosSessionSummary, "expectedCash"> = {
  salesCount: 0,
  salesTotal: 0,
  byMethod: { cash: 0, pix: 0, debit_card: 0, credit_card: 0, other: 0, on_account: 0, customer_credit: 0 },
  supplies: 0,
  withdrawals: 0,
};

/** Vendas por forma de pagamento e a conta do dinheiro que deveria estar na gaveta. */
function SessionTotals({ session, summary }: Pick<PosCloseSessionModalProps, "session" | "summary">) {
  const { formatCurrency } = useSettings();
  const totals = summary ?? { ...EMPTY_TOTALS, expectedCash: session.openingAmount };
  const methods = Object.entries(totals.byMethod).filter(([, value]) => value > 0) as [PosPaymentMethod, number][];
  const count = totals.salesCount;

  return (
    <>
      <div className="rounded-lg border border-slate-200 p-3">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Vendas deste caixa</p>
        <Line label={`${count} ${count === 1 ? "venda" : "vendas"}`} value={formatCurrency(totals.salesTotal)} strong />
        {methods.map(([method, value]) => (
          <Line key={method} label={POS_METHOD_LABELS[method]} value={formatCurrency(value)} />
        ))}
      </div>

      <div className="rounded-lg border border-slate-200 p-3">
        <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Dinheiro na gaveta</p>
        <Line label="Troco inicial" value={formatCurrency(session.openingAmount)} />
        <Line label="+ Vendas em dinheiro" value={formatCurrency(totals.byMethod.cash)} />
        <Line label="+ Reforços" value={formatCurrency(totals.supplies)} />
        <Line label="- Retiradas" value={formatCurrency(totals.withdrawals)} />
        <Line label="Deveria ter" value={formatCurrency(totals.expectedCash)} strong />
      </div>

    </>
  );
}

function CloseFields({ session, summary, error, isSaving, onConfirm, onClose }: Omit<PosCloseSessionModalProps, "open">) {
  const [counted, setCounted] = useState("");
  const [notes, setNotes] = useState("");

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (counted.trim()) onConfirm(counted, notes);
      }}
    >
      <SessionTotals session={session} summary={summary} />

      <Input id="counted-cash" label="Quanto dinheiro você contou na gaveta? (R$) *" inputMode="decimal" placeholder="0,00" autoFocus
        value={counted} onChange={(e) => setCounted(e.target.value)} />
      {counted.trim() && summary && <DifferenceNotice counted={parseBrazilianDecimal(counted) || 0} expected={summary.expectedCash} />}
      <Input id="close-notes" label="Observação (opcional)" placeholder="Ex.: faltou R$ 2 de troco" value={notes} onChange={(e) => setNotes(e.target.value)} />

      {error && <InlineAlert message={error} />}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Continuar vendendo</Button>
        <Button type="submit" loading={isSaving} disabled={!counted.trim()}>Fechar caixa</Button>
      </div>
    </form>
  );
}

/** Fechamento: resumo por forma de pagamento e conferência do dinheiro da gaveta. */
export function PosCloseSessionModal({ open, ...props }: PosCloseSessionModalProps) {
  return (
    <Modal open={open} onClose={props.onClose} title="Fechar o caixa" description="Conte o dinheiro da gaveta e confira com o que o sistema registrou." size="lg">
      <CloseFields {...props} />
    </Modal>
  );
}

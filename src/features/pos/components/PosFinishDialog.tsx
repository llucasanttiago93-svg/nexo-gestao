import Button from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { FINISH_STATUS_OPTIONS } from "@/features/pos/pos.status.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PosFinishDialog as FinishDialogState } from "@/features/pos/hooks/usePosFinishDialog";

/** Antes de gravar a venda: escolher a situação do pedido (Concluído, Em processamento, Enviado). */
export function PosFinishDialog({ dialog, total }: { dialog: FinishDialogState; total: number }) {
  const { formatCurrency } = useSettings();
  return (
    <Modal open={dialog.open} onClose={dialog.close} title="Finalizar venda" size="sm">
      <p className="text-sm text-slate-600">
        Total da venda: <strong className="text-slate-900">{formatCurrency(total)}</strong>. Qual a situação do pedido?
      </p>
      <fieldset className="mt-4 space-y-2">
        <legend className="sr-only">Situação do pedido</legend>
        {FINISH_STATUS_OPTIONS.map((option) => (
          <label key={option.value}
            className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-lg border px-3 py-2.5 ${dialog.status === option.value ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}>
            <input type="radio" name="pos-finish-status" value={option.value} checked={dialog.status === option.value}
              onChange={() => dialog.choose(option.value)} className="mt-1 h-4 w-4 accent-blue-600" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-slate-900">{option.label}</span>
              <span className="block text-xs text-slate-500">{option.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={dialog.close}>Voltar</Button>
        <Button onClick={dialog.confirm} className="bg-green-600 hover:bg-green-700">Finalizar venda</Button>
      </div>
    </Modal>
  );
}

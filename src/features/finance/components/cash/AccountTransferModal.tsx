import { Loader2 } from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { AccountTransfer } from "@/features/finance/hooks/useAccountTransfer";
import type { FinanceAccount } from "@/features/finance/finance.types";

const FIELD =
  "mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";

interface AccountTransferModalProps {
  transfer: AccountTransfer;
  accounts: FinanceAccount[];
}

/** Não é entrada nem saída de dinheiro: só muda de lugar (não conta como receita ou despesa). */
export function AccountTransferModal({ transfer, accounts }: AccountTransferModalProps) {
  const { formatCurrency } = useSettings();
  const active = accounts.filter((account) => account.isActive);
  const option = (account: FinanceAccount) => (
    <option key={account.id} value={account.id}>{account.name} ({formatCurrency(account.currentBalance)})</option>
  );

  return (
    <Modal open={transfer.open} onClose={transfer.close} title="Transferir entre contas" description="Ex.: depositar o dinheiro do caixa no banco. Não conta como venda nem como despesa.">
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); transfer.submit(); }}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Sai de
            <select value={transfer.sourceAccountId} onChange={(event) => transfer.setSource(event.target.value)} className={FIELD}>
              <option value="">Escolha a conta</option>
              {active.map(option)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Vai para
            <select value={transfer.destinationAccountId} onChange={(event) => transfer.setDestination(event.target.value)} className={FIELD}>
              <option value="">Escolha a conta</option>
              {active.filter((account) => account.id !== transfer.sourceAccountId).map(option)}
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
          <label className="block text-sm font-medium text-slate-700">
            Valor (R$)
            <input inputMode="decimal" value={transfer.amount} onChange={(event) => transfer.setAmount(event.target.value)} placeholder="0,00" className={FIELD} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Descrição (opcional)
            <input value={transfer.description} onChange={(event) => transfer.setDescription(event.target.value)} placeholder="Ex.: depósito do caixa" className={FIELD} />
          </label>
        </div>

        {transfer.errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{transfer.errorMessage}</p>}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={transfer.close} className="h-11 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancelar</button>
          <button type="submit" disabled={transfer.isSaving} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            {transfer.isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Transferir
          </button>
        </div>
      </form>
    </Modal>
  );
}

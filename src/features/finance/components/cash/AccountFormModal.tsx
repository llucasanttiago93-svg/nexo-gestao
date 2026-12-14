import { Loader2 } from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import { ACCOUNT_TYPE_LABELS } from "@/features/finance/finance.constants";

import type { AccountForm } from "@/features/finance/hooks/useAccountForm";
import type { FinanceAccountType } from "@/features/finance/finance.types";

const FIELD =
  "mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";
const TYPES = Object.entries(ACCOUNT_TYPE_LABELS) as [FinanceAccountType, string][];

/** Caixa da loja, Itaú, Nubank, cartão: onde o dinheiro entra e sai. */
export function AccountFormModal({ form }: { form: AccountForm }) {
  const { fields } = form;

  return (
    <Modal
      open={form.open}
      onClose={form.close}
      title={form.editing ? "Editar conta" : "Nova conta"}
      description="Cadastre cada lugar onde fica o seu dinheiro: a gaveta do caixa, cada banco e cada conta digital."
    >
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); form.submit(); }}>
        <label className="block text-sm font-medium text-slate-700">
          Nome
          <input autoFocus value={fields.name} onChange={(event) => form.change({ name: event.target.value })} placeholder="Ex.: Caixa da loja, Itaú, Nubank" className={FIELD} />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium text-slate-700">
            Tipo
            <select value={fields.type} onChange={(event) => form.change({ type: event.target.value as FinanceAccountType })} className={FIELD}>
              {TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Banco (opcional)
            <input value={fields.bankName} onChange={(event) => form.change({ bankName: event.target.value })} placeholder="Ex.: Itaú Unibanco" className={FIELD} />
          </label>
        </div>

        {form.editing ? (
          <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm">
            <input type="checkbox" checked={fields.isActive} onChange={(event) => form.change({ isActive: event.target.checked })} className="mt-0.5" />
            <span>
              <span className="block font-medium text-slate-900">Conta em uso</span>
              <span className="block text-xs text-slate-500">Desmarque se fechou a conta. O histórico continua guardado, mas ela some das opções de pagamento.</span>
            </span>
          </label>
        ) : (
          <label className="block text-sm font-medium text-slate-700">
            Quanto tem nela hoje (R$)
            <input inputMode="decimal" value={fields.initialBalance} onChange={(event) => form.change({ initialBalance: event.target.value })} placeholder="0,00" className={FIELD} />
            <span className="mt-1 block text-xs font-normal text-slate-500">O saldo de hoje no extrato ou o dinheiro na gaveta. Pode deixar 0.</span>
          </label>
        )}

        {form.errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{form.errorMessage}</p>}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={form.close} className="h-11 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Cancelar</button>
          <button type="submit" disabled={form.isSaving} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            {form.isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            {form.editing ? "Salvar alterações" : "Cadastrar conta"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

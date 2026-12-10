import { Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

import { MAX_INSTALLMENTS, calculateInstallmentValue } from "@/features/purchases/purchases.rules";
import { useSettings } from "@/features/settings/hooks/useSettings";

import type { PurchaseForm } from "@/features/purchases/hooks/usePurchaseForm";
import type { Supplier } from "@/features/suppliers/suppliers.types";

interface PurchaseSidePanelProps {
  form: PurchaseForm;
  suppliers: Supplier[];
}

const FIELD =
  "mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";
const LABEL = "block text-sm font-medium text-slate-700";

/** Fornecedor, datas, parcelas e o botão de registrar. */
export function PurchaseSidePanel({ form, suppliers }: PurchaseSidePanelProps) {
  const { formatCurrency } = useSettings();
  const hasValue = form.total > 0;

  return (
    <div className="space-y-4">
      <label className={LABEL}>
        Fornecedor
        <select value={form.supplierId} onChange={(event) => form.setSupplierId(event.target.value)} className={FIELD}>
          <option value="">Escolha o fornecedor</option>
          {suppliers.map((supplier) => (
            <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
          ))}
        </select>
        {suppliers.length === 0 && (
          <Link to="/suppliers/new" className="mt-1 inline-block text-xs font-medium text-blue-600">
            Cadastrar o primeiro fornecedor
          </Link>
        )}
      </label>

      <label className={LABEL}>
        Data da compra
        <input type="date" value={form.purchaseDate} onChange={(event) => form.setPurchaseDate(event.target.value)} className={FIELD} />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className={LABEL}>
          Parcelas
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_INSTALLMENTS}
            value={form.installments}
            onChange={(event) => form.setInstallments(Number(event.target.value))}
            className={FIELD}
          />
        </label>

        <label className={LABEL}>
          1º vencimento
          <input type="date" value={form.firstDueDate} onChange={(event) => form.setFirstDueDate(event.target.value)} className={FIELD} />
        </label>
      </div>

      <label className={LABEL}>
        Observações
        <textarea value={form.notes} onChange={(event) => form.setNotes(event.target.value)} rows={2} className={`${FIELD} h-auto py-2`} />
      </label>

      <div className="rounded-xl bg-slate-50 p-4">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-slate-600">Total da compra</span>
          <span className="text-xl font-bold text-slate-900">{formatCurrency(form.total)}</span>
        </div>
        {hasValue && form.installments > 1 && (
          <p className="mt-1 text-right text-xs text-slate-500">
            {form.installments}x de {formatCurrency(calculateInstallmentValue(form.total, form.installments))}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500">
          Ao registrar, o estoque e o custo dos produtos são atualizados
          {hasValue ? " e a conta a pagar é criada no financeiro." : "."}
        </p>
      </div>

      {form.errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{form.errorMessage}</p>}

      <button
        type="button"
        onClick={form.submit}
        disabled={form.isSubmitting}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-base font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
      >
        {form.isSubmitting && <Loader2 className="h-5 w-5 animate-spin" />}
        Registrar compra
      </button>
    </div>
  );
}

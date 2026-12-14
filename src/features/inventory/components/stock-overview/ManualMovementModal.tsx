import { Loader2, Search, X } from "lucide-react";

import { Modal } from "@/components/ui/Modal";
import { MANUAL_MOVEMENT_OPTIONS } from "@/features/inventory/inventory.rules";

import type { ManualMovement } from "@/features/inventory/hooks/useManualMovement";

const FIELD =
  "mt-1 h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-base text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:text-sm";

function ProductPicker({ movement }: { movement: ManualMovement }) {
  if (movement.product) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-900">{movement.product.name}</p>
          <p className="text-xs text-slate-600">{movement.product.sku} · tem {movement.product.stock} em estoque</p>
        </div>
        <button type="button" onClick={movement.unpick} aria-label="Trocar produto" className="rounded p-1 text-slate-500 hover:bg-blue-100">
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input autoFocus value={movement.term} onChange={(event) => movement.setTerm(event.target.value)} placeholder="Nome, código ou código de barras" aria-label="Buscar produto" className={`${FIELD} mt-0 pl-9`} />
      </label>
      {movement.options.length > 0 && (
        <ul className="absolute inset-x-0 top-12 z-10 max-h-64 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg">
          {movement.options.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => movement.pick(item)} className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-slate-50">
                <span className="truncate font-medium text-slate-900">{item.name}</span>
                <span className="shrink-0 text-xs text-slate-500">{item.stock} em estoque</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {movement.term.trim() && !movement.isSearching && movement.options.length === 0 && (
        <p className="mt-1 text-xs text-slate-500">Nenhum produto ativo encontrado.</p>
      )}
    </div>
  );
}

function KindOptions({ movement }: { movement: ManualMovement }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium text-slate-700">O que aconteceu?</legend>
      {MANUAL_MOVEMENT_OPTIONS.map((option) => (
        <label key={option.value} className={`flex cursor-pointer gap-3 rounded-lg border p-3 ${movement.kind === option.value ? "border-blue-500 bg-blue-50" : "border-slate-200"}`}>
          <input type="radio" name="movement-kind" checked={movement.kind === option.value} onChange={() => movement.setKind(option.value)} className="mt-0.5" />
          <span>
            <span className="block text-sm font-medium text-slate-900">{option.label}</span>
            <span className="block text-xs text-slate-500">{option.hint}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}

/** Entrada que não é compra ou saída que não é venda, com o motivo guardado no histórico. */
export function ManualMovementModal({ movement }: { movement: ManualMovement }) {
  return (
    <Modal open={movement.open} onClose={movement.close} title="Lançar entrada ou saída" description="Para o que não passa por compra nem por venda. Fica registrado no histórico com o seu nome.">
      <form className="space-y-4" onSubmit={(event) => { event.preventDefault(); movement.submit(); }}>
        {movement.done && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{movement.done} Pode lançar outro.</p>}
        <div>
          <p className="mb-1 text-sm font-medium text-slate-700">Produto</p>
          <ProductPicker movement={movement} />
        </div>
        <KindOptions movement={movement} />
        <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
          <label className="block text-sm font-medium text-slate-700">
            Quantidade
            <input type="number" inputMode="numeric" min={1} step={1} value={movement.quantity} onChange={(event) => movement.setQuantity(event.target.value)} className={FIELD} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Motivo (opcional)
            <input value={movement.notes} onChange={(event) => movement.setNotes(event.target.value)} placeholder="Ex.: caiu da prateleira" className={FIELD} />
          </label>
        </div>
        {movement.stockAfter !== null && (
          <p className="text-sm text-slate-600">Depois de lançar, o estoque fica em <strong>{movement.stockAfter}</strong>.</p>
        )}
        {movement.errorMessage && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{movement.errorMessage}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={movement.close} className="h-11 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50">Fechar</button>
          <button type="submit" disabled={movement.isSaving} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
            {movement.isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
            Lançar no estoque
          </button>
        </div>
      </form>
    </Modal>
  );
}

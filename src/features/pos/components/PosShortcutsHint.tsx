import { Keyboard } from "lucide-react";
import { useState } from "react";

import { Modal } from "@/components/ui/Modal";
import { POS_SHORTCUTS } from "@/features/pos/pos.constants";

const KEY = "rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-xs text-slate-700";

/** Botãozinho "Atalhos" na barra de baixo (só em telas com teclado): abre a lista numa janela, sem ocupar a tela. */
export function PosShortcutsHint() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} title="Atalhos do teclado"
        className="hidden h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:inline-flex">
        <Keyboard className="h-4 w-4" aria-hidden="true" /> Atalhos
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Atalhos do teclado" size="sm">
        <ul className="space-y-2 text-sm text-slate-700">
          {POS_SHORTCUTS.map((shortcut) => (
            <li key={shortcut.key}><kbd className={KEY}>{shortcut.key}</kbd> {shortcut.label}</li>
          ))}
          <li><kbd className={KEY}>3*código</kbd> lança 3 unidades do produto</li>
        </ul>
      </Modal>
    </>
  );
}

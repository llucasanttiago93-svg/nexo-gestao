import { Keyboard } from "lucide-react";

import { POS_SHORTCUTS } from "@/features/pos/pos.constants";

/** Atalhos de teclado do caixa, fechados num link para não poluir (só em telas com teclado). */
export function PosShortcutsHint() {
  return (
    <details className="hidden border-t border-slate-100 pt-3 text-xs text-slate-500 lg:block">
      <summary className="inline-flex cursor-pointer items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900">
        <Keyboard className="h-4 w-4" aria-hidden="true" /> Atalhos do teclado
      </summary>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
        {POS_SHORTCUTS.map((shortcut) => (
          <li key={shortcut.key}>
            <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">{shortcut.key}</kbd>{" "}
            {shortcut.label}
          </li>
        ))}
        <li><kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">3*código</kbd> 3 unidades</li>
      </ul>
    </details>
  );
}

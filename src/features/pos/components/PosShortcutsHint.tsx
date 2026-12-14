import { Keyboard } from "lucide-react";

import { POS_SHORTCUTS } from "@/features/pos/pos.constants";

/** Lembrete discreto dos atalhos de teclado do caixa. */
export function PosShortcutsHint() {
  return (
    <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500 lg:flex">
      <Keyboard className="h-4 w-4" aria-hidden="true" />
      {POS_SHORTCUTS.map((shortcut) => (
        <span key={shortcut.key}>
          <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700">{shortcut.key}</kbd>{" "}
          {shortcut.label}
        </span>
      ))}
    </div>
  );
}

import type { Ref } from "react";

import type { DiscountMode } from "@/features/pos/hooks/useLinePricing";

interface PosMoneyDiscountFieldProps {
  id: string;
  label: string;
  value: string;
  mode: DiscountMode;
  onChange: (value: string) => void;
  onToggleMode: () => void;
  inputRef?: Ref<HTMLInputElement>;
}

const MODES: { value: DiscountMode; label: string; title: string }[] = [
  { value: "value", label: "R$", title: "Desconto em reais" },
  { value: "percent", label: "%", title: "Desconto em porcentagem" },
];

/** Campo de desconto com os dois botões à vista: R$ (já marcado) e %. */
export function PosMoneyDiscountField({ id, label, value, mode, onChange, onToggleMode, inputRef }: PosMoneyDiscountFieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex">
        <input id={id} ref={inputRef} inputMode="decimal" placeholder={mode === "value" ? "0,00" : "0"} value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full min-w-0 rounded-l-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        {MODES.map((option, index) => {
          const active = option.value === mode;
          return (
            <button key={option.value} type="button" aria-pressed={active} title={option.title} onClick={() => { if (!active) onToggleMode(); }}
              className={`h-11 w-10 shrink-0 border border-l-0 border-slate-200 text-sm font-semibold transition ${index === MODES.length - 1 ? "rounded-r-lg" : ""} ${active ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-600 hover:bg-slate-100"}`}>
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

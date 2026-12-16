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

/** Campo de desconto com o botão para trocar entre R$ e %. */
export function PosMoneyDiscountField({ id, label, value, mode, onChange, onToggleMode, inputRef }: PosMoneyDiscountFieldProps) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>
      <div className="flex">
        <input id={id} ref={inputRef} inputMode="decimal" placeholder={mode === "value" ? "0,00" : "0"} value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-11 w-full min-w-0 rounded-l-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        <button type="button" onClick={onToggleMode} title="Trocar entre R$ e %"
          className="h-11 w-12 shrink-0 rounded-r-lg border border-l-0 border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 hover:bg-slate-100">
          {mode === "value" ? "R$" : "%"}
        </button>
      </div>
    </div>
  );
}

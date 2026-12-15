import { useCallback, useRef, useState } from "react";

import { CalendarDays, ChevronDown } from "lucide-react";

import { PeriodPickerPanel } from "@/components/ui/PeriodPickerPanel";
import { useDismiss } from "@/hooks/useDismiss";
import { PERIOD_PRESETS, formatSelection, presetSelection, type PeriodSelection } from "@/utils/period";

interface PeriodPickerProps {
  /** Ex.: "Data do pedido". */
  label: string;
  /** null = todas as datas. */
  value: PeriodSelection | null;
  onChange: (selection: PeriodSelection) => void;
}

/** Filtro de período como o do Bling: botão com o período e, ao clicar, atalhos, mês com setas e datas. */
export function PeriodPicker({ label, value, onChange }: PeriodPickerProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);
  const presetLabel = PERIOD_PRESETS.find((preset) => preset.value === value?.preset)?.label;
  const text = !value ? "todas as datas" : presetLabel === "Hoje" || presetLabel === "Ontem" ? `${presetLabel} (${formatSelection(value)})` : formatSelection(value);
  const choose = (selection: PeriodSelection) => { onChange(selection); setOpen(false); };

  return (
    <div ref={ref} className="relative w-full sm:w-auto">
      <button type="button" onClick={() => setOpen((current) => !current)} aria-expanded={open}
        className="flex h-10 w-full items-center gap-2 rounded-lg border border-[var(--color-border)] bg-white px-3 text-left text-sm text-[var(--color-text-primary)] hover:bg-slate-50 sm:w-auto">
        <CalendarDays className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">
          <span className="text-slate-500">{label}: </span>
          {text}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 z-30 mt-2 w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
          <PeriodPickerPanel value={value ?? presetSelection("today")} onSelect={choose} onPreset={(preset) => choose(presetSelection(preset))} />
        </div>
      )}
    </div>
  );
}

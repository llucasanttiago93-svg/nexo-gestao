import { Trash2 } from "lucide-react";

import type { BoxDraft } from "@/features/shipping/shipping.inputs";

type NumberField = "lengthCm" | "widthCm" | "heightCm" | "weightKg";

interface BoxRowProps {
  box: BoxDraft;
  onName: (name: string) => void;
  onNumber: (field: NumberField, text: string) => void;
  onRemove: () => void;
}

const INPUT = "h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";

const NUMBERS: { field: NumberField; label: string; step: string }[] = [
  { field: "lengthCm", label: "Compr. (cm)", step: "0.5" },
  { field: "widthCm", label: "Largura (cm)", step: "0.5" },
  { field: "heightCm", label: "Altura (cm)", step: "0.5" },
  { field: "weightKg", label: "Peso vazia (kg)", step: "0.01" },
];

/** Uma caixa: nome, três medidas e o peso dela vazia. */
export function BoxRow({ box, onName, onNumber, onRemove }: BoxRowProps) {
  return (
    <div className="grid grid-cols-2 items-end gap-2 rounded-lg border border-slate-100 p-3 sm:grid-cols-[1.5fr_repeat(4,1fr)_auto] sm:border-0 sm:p-0">
      <label className="col-span-2 text-xs text-slate-500 sm:col-span-1">
        Nome
        <input value={box.name} onChange={(event) => onName(event.target.value)} placeholder="Ex.: Pequena" maxLength={60} className={INPUT} />
      </label>
      {NUMBERS.map(({ field, label, step }) => (
        <label key={field} className="text-xs text-slate-500">
          {label}
          <input type="number" min="0" step={step} inputMode="decimal" value={box[field] || ""} onChange={(event) => onNumber(field, event.target.value)} className={INPUT} />
        </label>
      ))}
      <button type="button" onClick={onRemove} aria-label={`Remover a caixa ${box.name || "sem nome"}`} className="col-span-2 flex h-10 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 sm:col-span-1 sm:w-10">
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        <span className="ml-2 text-xs sm:hidden">Remover caixa</span>
      </button>
    </div>
  );
}

import { TextField } from "@/components/ui/TextField";

import type { PackageSize } from "@/features/shipping/shipping.types";

interface PackageFieldsProps {
  idPrefix: string;
  size: PackageSize;
  onChange: (field: keyof PackageSize, text: string) => void;
}

const FIELDS: { field: keyof PackageSize; label: string }[] = [
  { field: "weightKg", label: "Peso (kg)" },
  { field: "lengthCm", label: "Comprimento (cm)" },
  { field: "widthCm", label: "Largura (cm)" },
  { field: "heightCm", label: "Altura (cm)" },
];

/** Peso e medidas da caixa. */
export function PackageFields({ idPrefix, size, onChange }: PackageFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {FIELDS.map(({ field, label }) => (
        <TextField
          key={field}
          id={`${idPrefix}-${field}`}
          label={label}
          type="number"
          min="0"
          step={field === "weightKg" ? "0.01" : "1"}
          inputMode="decimal"
          value={size[field] || ""}
          onChange={(event) => onChange(field, event.target.value)}
        />
      ))}
    </div>
  );
}

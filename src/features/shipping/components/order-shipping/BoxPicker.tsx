import type { ShippingBox } from "@/features/shipping/shipping.types";

interface BoxPickerProps {
  boxes: ShippingBox[];
  value: string | null;
  onChange: (boxId: string | null) => void;
}

const OTHER = "";
const SELECT_CLASS = "h-11 w-full rounded-lg border border-[var(--color-border)] bg-white px-3 text-sm outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary)]/10";

const describe = (box: ShippingBox) => `${box.name} (${box.lengthCm} x ${box.widthCm} x ${box.heightCm} cm)`;

/** Escolha entre as caixas cadastradas ou "outra medida" (digitada). */
export function BoxPicker({ boxes, value, onChange }: BoxPickerProps) {
  if (boxes.length === 0) {
    return (
      <p className="mb-3 text-xs text-[var(--color-text-muted)]">
        Dica: cadastre as suas caixas em Configurações › Envio e etiquetas para escolher aqui sem digitar as medidas.
      </p>
    );
  }

  return (
    <div className="mb-3">
      <label htmlFor="label-box" className="mb-1.5 block text-sm font-medium text-[var(--color-text-primary)]">Caixa</label>
      <select id="label-box" value={value ?? OTHER} onChange={(event) => onChange(event.target.value || null)} className={SELECT_CLASS}>
        {boxes.map((box) => <option key={box.id} value={box.id}>{describe(box)}</option>)}
        <option value={OTHER}>Outra medida (digitar abaixo)</option>
      </select>
    </div>
  );
}

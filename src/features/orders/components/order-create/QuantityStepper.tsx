import { Minus, Plus } from "lucide-react";

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
  id?: string;
  /** Usado no aria-label dos botões, ex.: "de Camiseta". */
  labelSuffix?: string;
  incrementDisabled?: boolean;
  className: string;
  buttonClassName: string;
  inputClassName: string;
  iconSize: number;
}

/** Campo de quantidade com botões de diminuir e aumentar. */
export function QuantityStepper({
  value,
  max,
  onChange,
  id,
  labelSuffix = "",
  incrementDisabled,
  className,
  buttonClassName,
  inputClassName,
  iconSize,
}: QuantityStepperProps) {
  const button = `flex shrink-0 items-center justify-center transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 ${buttonClassName}`;

  return (
    <div className={`flex overflow-hidden rounded-lg border border-[var(--color-border)] bg-white ${className}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        className={`${button} border-r border-[var(--color-border)]`}
        aria-label={`Diminuir quantidade${labelSuffix}`}
      >
        <Minus size={iconSize} />
      </button>

      <input
        id={id}
        type="number"
        min={1}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={`min-w-0 flex-1 border-0 bg-transparent text-center text-sm outline-none ${inputClassName}`}
      />

      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={incrementDisabled ?? value >= max}
        className={`${button} border-l border-[var(--color-border)]`}
        aria-label={`Aumentar quantidade${labelSuffix}`}
      >
        <Plus size={iconSize} />
      </button>
    </div>
  );
}

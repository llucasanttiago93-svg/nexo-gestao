interface MoneyInputProps {
  id: string;
  label: string;
  symbol: string;
  value: number;
  onChange: (value: string) => void;
}

export function MoneyInput({ id, label, symbol, value, onChange }: MoneyInputProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-[var(--color-text-secondary)]">
        {label}
      </label>

      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
          {symbol}
        </span>

        <input
          id={id}
          type="number"
          min={0}
          step="0.01"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full rounded-lg border border-[var(--color-border)] pl-10 pr-3 text-right text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>
    </div>
  );
}

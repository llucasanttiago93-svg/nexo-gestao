import { Search } from "lucide-react";

interface ProductsSearchInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function ProductsSearchInput({ value, onChange }: ProductsSearchInputProps) {
  return (
    <div className="relative w-full sm:max-w-md">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
      />

      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Buscar produto"
        placeholder="Buscar por nome ou código..."
        className="h-10 w-full rounded-lg border border-[var(--color-border)] bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:ring-2 focus:ring-blue-100"
      />
    </div>
  );
}

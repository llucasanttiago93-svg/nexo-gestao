import type { LucideIcon } from "lucide-react";

interface OrderSectionHeaderProps {
  icon: LucideIcon;
  /** Cores do ícone, ex.: "bg-blue-50 text-blue-600". */
  iconClassName: string;
  title: string;
  description: string;
}

export function OrderSectionHeader({
  icon: Icon,
  iconClassName,
  title,
  description,
}: OrderSectionHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconClassName}`}>
        <Icon size={18} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</h2>
        <p className="text-xs text-[var(--color-text-muted)]">{description}</p>
      </div>
    </div>
  );
}

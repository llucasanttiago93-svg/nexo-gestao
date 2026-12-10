import type { PropsWithChildren } from "react";
import type { LucideIcon } from "lucide-react";

interface SidebarCardProps {
  icon: LucideIcon;
  iconClassName: string;
  title: string;
}

/** Cartão da coluna lateral dos detalhes do pedido. */
export function SidebarCard({
  icon: Icon,
  iconClassName,
  title,
  children,
}: PropsWithChildren<SidebarCardProps>) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-3">
        <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${iconClassName}`}>
          <Icon size={18} />
        </div>

        <h2 className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</h2>
      </div>

      {children}
    </section>
  );
}

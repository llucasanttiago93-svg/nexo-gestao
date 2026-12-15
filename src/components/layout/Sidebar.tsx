import { PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { BrandMark } from "@/components/layout/BrandMark";
import { NavigationFooter, NavigationList } from "@/components/layout/NavigationList";

interface SidebarProps {
  /** Menu recolhido: só os ícones, para sobrar espaço para a tela. */
  collapsed: boolean;
  onToggle: () => void;
}

const TOGGLE = "rounded-lg p-2 text-[var(--color-text-muted)] transition hover:bg-slate-100 hover:text-[var(--color-text-primary)]";

/** Menu lateral fixo (telas grandes), que pode ser recolhido. */
export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const toggleLabel = collapsed ? "Mostrar o menu" : "Esconder o menu";

  return (
    <aside
      className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] transition-[width] duration-200 lg:flex ${collapsed ? "w-[4.25rem]" : "w-60"}`}
    >
      <div className={`flex h-16 shrink-0 items-center border-b border-[var(--color-border)] ${collapsed ? "justify-center" : "justify-between pl-5 pr-2"}`}>
        {!collapsed && <BrandMark />}
        <button type="button" onClick={onToggle} title={toggleLabel} aria-label={toggleLabel} aria-expanded={!collapsed} className={TOGGLE}>
          {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
        </button>
      </div>

      <NavigationList compact={collapsed} />
      <NavigationFooter compact={collapsed} />
    </aside>
  );
}

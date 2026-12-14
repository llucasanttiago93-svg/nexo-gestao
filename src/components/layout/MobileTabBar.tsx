import { Menu } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useNavigation } from "@/components/layout/useNavigation";

const TAB_CLASS = "flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-medium transition-colors";

interface MobileTabBarProps {
  onMoreClick: () => void;
}

/** Barra de atalhos fixa no rodapé do celular. */
export function MobileTabBar({ onMoreClick }: MobileTabBarProps) {
  const { tabs } = useNavigation();

  return (
    <nav
      aria-label="Atalhos"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[var(--color-border)] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {tabs.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${TAB_CLASS} ${isActive ? "text-blue-700" : "text-[var(--color-text-secondary)]"}`
            }
          >
            <Icon size={20} />
            <span className="max-w-full truncate px-1">{item.shortLabel ?? item.label}</span>
          </NavLink>
        );
      })}

      <button type="button" onClick={onMoreClick} className={`${TAB_CLASS} text-[var(--color-text-secondary)]`}>
        <Menu size={20} />
        <span>Mais</span>
      </button>
    </nav>
  );
}

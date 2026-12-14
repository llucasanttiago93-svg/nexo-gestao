import { NavLink, useLocation } from "react-router-dom";

import { useNavigation } from "@/components/layout/useNavigation";

import { findActivePath, type NavigationItem } from "@/app/navigation";

interface NavigationListProps {
  /** Chamado ao clicar num item (no celular, fecha o menu). */
  onNavigate?: () => void;
}

function NavigationLink({ item, active, onNavigate }: { item: NavigationItem; active: boolean; onNavigate?: () => void }) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      className={() =>
        [
          "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
          active
            ? "bg-blue-50 text-blue-700"
            : "text-[var(--color-text-secondary)] hover:bg-slate-50 hover:text-[var(--color-text-primary)]",
        ].join(" ")
      }
    >
      <Icon size={18} className="shrink-0" />
      <span className="flex-1 text-left">{item.label}</span>
    </NavLink>
  );
}

/** Itens do menu principal, agrupados por seção. */
/** Caminho do item destacado, considerando o menu todo (principal + rodapé). */
function useActivePath() {
  const { pathname } = useLocation();
  const { sections, footer } = useNavigation();
  const paths = [...sections.flatMap((section) => section.items), ...footer].map((item) => item.to);
  return findActivePath(pathname, paths);
}

export function NavigationList({ onNavigate }: NavigationListProps) {
  const { sections } = useNavigation();
  const activePath = useActivePath();

  return (
    <nav className="flex-1 overflow-y-auto px-3 py-5">
      {sections.map((section, index) => (
        <div key={section.title ?? index} className={index === 0 ? "" : "mt-7"}>
          {section.title && (
            <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {section.title}
            </div>
          )}

          <div className="space-y-1">
            {section.items.map((item) => (
              <NavigationLink key={item.to} item={item} active={item.to === activePath} onNavigate={onNavigate} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

/** Itens fixos do rodapé do menu (equipe, assinatura, configurações). */
export function NavigationFooter({ onNavigate }: NavigationListProps) {
  const { footer } = useNavigation();
  const activePath = useActivePath();

  return (
    <div className="space-y-1 border-t border-[var(--color-border)] p-3">
      {footer.map((item) => (
        <NavigationLink key={item.to} item={item} active={item.to === activePath} onNavigate={onNavigate} />
      ))}
    </div>
  );
}

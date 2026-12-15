import { NavLink, useLocation } from "react-router-dom";

import { useNavigation } from "@/components/layout/useNavigation";

import { findActivePath, type NavigationItem } from "@/app/navigation";

interface NavigationListProps {
  /** Chamado ao clicar num item (no celular, fecha o menu). */
  onNavigate?: () => void;
  /** Menu recolhido: só os ícones (o nome aparece ao passar o mouse). */
  compact?: boolean;
}

interface NavigationLinkProps extends NavigationListProps {
  item: NavigationItem;
  active: boolean;
}

function NavigationLink({ item, active, onNavigate, compact }: NavigationLinkProps) {
  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      onClick={onNavigate}
      title={compact ? item.label : undefined}
      aria-label={compact ? item.label : undefined}
      className={[
        "flex w-full items-center gap-3 rounded-lg py-2 text-sm font-medium transition-colors",
        compact ? "justify-center px-0" : "px-3",
        active ? "bg-blue-50 text-blue-700" : "text-[var(--color-text-secondary)] hover:bg-slate-50 hover:text-[var(--color-text-primary)]",
      ].join(" ")}
    >
      <Icon size={18} className="shrink-0" aria-hidden="true" />
      {!compact && <span className="flex-1 truncate text-left">{item.label}</span>}
    </NavLink>
  );
}

/** Caminho do item destacado, considerando o menu todo (principal, rodapé e menu do usuário). */
function useActivePath() {
  const { pathname } = useLocation();
  const { sections, footer, account } = useNavigation();
  const paths = [...sections.flatMap((section) => section.items), ...footer, ...account].map((item) => item.to);
  return findActivePath(pathname, paths);
}

/** Itens do menu principal, agrupados por seção. */
export function NavigationList({ onNavigate, compact = false }: NavigationListProps) {
  const { sections } = useNavigation();
  const activePath = useActivePath();

  return (
    <nav aria-label="Menu principal" className={`flex-1 overflow-y-auto py-4 ${compact ? "px-2 [scrollbar-width:none]" : "px-3 [scrollbar-width:thin]"}`}>
      {sections.map((section, index) => (
        <div key={section.title ?? index} className={index === 0 ? "" : compact ? "mt-3 border-t border-[var(--color-border)] pt-3" : "mt-5"}>
          {section.title && !compact && (
            <div className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
              {section.title}
            </div>
          )}

          <div className="space-y-0.5">
            {section.items.map((item) => (
              <NavigationLink key={item.to} item={item} active={item.to === activePath} onNavigate={onNavigate} compact={compact} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}

/** Itens fixos do rodapé do menu (equipe e configurações). */
export function NavigationFooter({ onNavigate, compact = false }: NavigationListProps) {
  const { footer } = useNavigation();
  const activePath = useActivePath();

  return (
    <div className={`space-y-0.5 border-t border-[var(--color-border)] py-2 ${compact ? "px-2" : "px-3"}`}>
      {footer.map((item) => (
        <NavigationLink key={item.to} item={item} active={item.to === activePath} onNavigate={onNavigate} compact={compact} />
      ))}
    </div>
  );
}

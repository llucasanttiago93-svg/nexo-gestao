import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { NavLink } from "react-router-dom";

import { useActivePath, useNavigation } from "@/components/layout/useNavigation";

import type { NavigationSection } from "@/app/navigation";

const TOP_ITEM = "inline-flex h-10 shrink-0 items-center gap-1 rounded-lg px-3 text-sm font-medium transition-colors";
const activeClass = (active: boolean) =>
  active ? "bg-blue-50 text-blue-700" : "text-[var(--color-text-secondary)] hover:bg-slate-100 hover:text-[var(--color-text-primary)]";

interface GroupProps {
  section: NavigationSection;
  open: boolean;
  activePath: string | null;
  onToggle: () => void;
  onClose: () => void;
}

/** Um grupo do menu (Vendas, Cadastros...): clica e abre a lista das telas daquele grupo. */
function TopMenuGroup({ section, open, activePath, onToggle, onClose }: GroupProps) {
  const active = section.items.some((item) => item.to === activePath);
  return (
    <div className="relative z-50">
      <button type="button" onClick={onToggle} aria-expanded={open} aria-haspopup="true" className={`${TOP_ITEM} ${activeClass(active || open)}`}>
        {section.title}
        <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
          {section.items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} onClick={onClose}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${activeClass(item.to === activePath)}`}>
                <Icon size={17} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Menu no alto da tela (computador e notebook), no jeito do Bling: grupos que abrem ao clicar. */
export function TopMenu() {
  const { sections } = useNavigation();
  const activePath = useActivePath();
  const [openTitle, setOpenTitle] = useState<string | null>(null);
  const close = () => setOpenTitle(null);

  return (
    <nav aria-label="Menu principal" className="hidden min-w-0 items-center gap-0.5 lg:flex"
      onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      {openTitle && <button type="button" aria-label="Fechar menu" tabIndex={-1} className="fixed inset-0 z-40 cursor-default" onClick={close} />}
      {sections.map((section) => {
        if (!section.title) {
          return section.items.map((item) => (
            <NavLink key={item.to} to={item.to} onClick={close} className={`relative z-50 ${TOP_ITEM} ${activeClass(item.to === activePath)}`}>{item.label}</NavLink>
          ));
        }
        const title = section.title;
        return (
          <TopMenuGroup key={title} section={section} open={openTitle === title} activePath={activePath}
            onToggle={() => setOpenTitle((current) => (current === title ? null : title))} onClose={close} />
        );
      })}
    </nav>
  );
}

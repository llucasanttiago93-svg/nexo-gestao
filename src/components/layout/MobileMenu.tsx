import { X } from "lucide-react";

import { BrandMark } from "@/components/layout/BrandMark";
import { NavigationFooter, NavigationList } from "@/components/layout/NavigationList";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/** Menu em gaveta (celular e tablet). */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button type="button" aria-label="Fechar menu" onClick={onClose} className="absolute inset-0 bg-black/40" />

      <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-xl pb-[env(safe-area-inset-bottom)]">
        <div className="flex h-16 items-center justify-between border-b border-[var(--color-border)] px-5">
          <BrandMark />

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar menu"
            className="rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-slate-100 hover:text-[var(--color-text-primary)]"
          >
            <X size={20} />
          </button>
        </div>

        <NavigationList onNavigate={onClose} />
        <NavigationFooter onNavigate={onClose} />
      </aside>
    </div>
  );
}

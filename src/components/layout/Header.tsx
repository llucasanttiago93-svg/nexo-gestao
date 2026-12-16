import { Menu } from "lucide-react";

import { BrandMark } from "@/components/layout/BrandMark";
import { TopMenu } from "@/components/layout/TopMenu";
import { TrialBadge } from "@/components/layout/TrialBadge";
import { UserMenu } from "@/components/layout/UserMenu";
import { GlobalSearch } from "@/features/search/components/GlobalSearch";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 lg:h-14 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 pt-[env(safe-area-inset-top)] sm:px-6">
      <div className="flex min-w-0 items-center gap-3 lg:gap-2">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Abrir menu"
          className="inline-flex shrink-0 items-center justify-center rounded-lg p-2 text-[var(--color-text-secondary)] transition hover:bg-slate-100 hover:text-[var(--color-text-primary)] lg:hidden"
        >
          <Menu size={21} />
        </button>

        <span className="text-base font-bold tracking-tight text-[var(--color-text-primary)] lg:hidden">NEXO</span>
        <div className="hidden shrink-0 pr-2 lg:block"><BrandMark /></div>
        <TopMenu />
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <GlobalSearch />
        <TrialBadge />
        <UserMenu />
      </div>
    </header>
  );
}
